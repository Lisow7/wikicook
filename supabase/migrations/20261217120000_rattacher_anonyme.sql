-- Un visiteur qui a signalé ou noté sans compte, puis se connecte sur le même appareil, garde
-- ses signalements et ses notes (planche J5, A4). Pas d'identifiant à deviner : le compte
-- anonyme remet d'abord un jeton à usage unique (gardé dans un cookie HttpOnly), que le compte
-- créé présente ensuite. Seule l'empreinte du jeton est gardée, 30 minutes au plus.

create table public.anon_claims (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  anon_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '30 minutes',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index anon_claims_anon_idx on public.anon_claims (anon_id);
alter table public.anon_claims enable row level security;
revoke all on public.anon_claims from anon, authenticated;
-- Aucune règle : la table n'est lue et écrite que par les deux fonctions ci-dessous.

-- Appelée avec la session anonyme, juste avant de partir vers Google ou Discord.
create function public.preparer_rattachement() returns text
language plpgsql security definer set search_path = ''
as $$
declare
  jeton text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if auth.uid() is null or not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'session anonyme requise' using errcode = '42501';
  end if;
  delete from public.anon_claims where anon_id = auth.uid() or expires_at < now();
  insert into public.anon_claims (token_hash, anon_id)
  values (encode(extensions.digest(jeton, 'sha256'), 'hex'), auth.uid());
  return jeton;
end
$$;

-- Appelée avec le compte (profil créé) : reprend signalements et notes, puis efface l'anonyme.
create function public.rattacher_anonyme(p_jeton text) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  ancien uuid;
  n integer;
begin
  if not public.est_membre() or not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'compte requis' using errcode = '42501';
  end if;
  delete from public.anon_claims
   where token_hash = encode(extensions.digest(coalesce(p_jeton, ''), 'sha256'), 'hex')
     and expires_at > now()
  returning anon_id into ancien;
  if ancien is null or ancien = auth.uid() then return 0; end if;
  update public.reports set user_id = auth.uid() where user_id = ancien;
  get diagnostics n = row_count;
  -- Une note déjà donnée avec le compte l'emporte.
  insert into public.ratings (recipe_id, user_id, stars, reasons)
  select recipe_id, auth.uid(), stars, reasons from public.ratings where user_id = ancien
  on conflict (recipe_id, user_id) do nothing;
  delete from auth.users where id = ancien and is_anonymous;
  perform public.journaliser('rattachement', ancien::text, jsonb_build_object('signalements', n));
  return n;
end
$$;

revoke execute on function public.preparer_rattachement(), public.rattacher_anonyme(text)
  from public, anon, authenticated;
grant execute on function public.preparer_rattachement(), public.rattacher_anonyme(text) to authenticated;

-- « Ma participation » (planche J5, B2) : les signalements de la personne, avec le titre de la
-- fiche, sans les données du déclarant (nom, e-mail) ni le fil Discord.
create function public.mes_signalements()
returns table (
  numero bigint, genre text, region text, slug text, titre text, cible text, type text,
  statut text, reponse text, cree_le timestamptz, maj_le timestamptz, code text
)
language sql stable security definer set search_path = ''
as $$
  select rp.number, rp.kind, r.region_id, r.slug, v.content ->> 'titre', rp.target,
         coalesce(rp.error_type, rp.illegal_type), rp.status, rp.reply, rp.created_at,
         rp.updated_at, public.code_suivi(auth.uid())
    from public.reports rp
    left join public.recipes r on r.id = rp.recipe_id
    left join public.recipe_versions v on v.id = r.current_version_id
   where auth.uid() is not null and rp.user_id = auth.uid()
   order by rp.created_at desc
   limit 200
$$;

revoke execute on function public.mes_signalements() from public, anon, authenticated;
grant execute on function public.mes_signalements() to authenticated;
