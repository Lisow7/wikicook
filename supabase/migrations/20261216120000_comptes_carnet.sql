-- Comptes et carnet synchronisé (jalon 4, SPEC F7 et F8).
-- profiles : un par compte, créé seulement après la case « J'ai 15 ans ou plus » (CA8.4).
-- user_items : le carnet, élément par élément (« favori:asie-du-sud/dal-tadka »), avec sa date
-- de modification en millisecondes : la plus récente l'emporte (CA7.4). Valeur nulle = supprimé.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null check (char_length(pseudo) between 1 and 40 and pseudo !~ '[[:cntrl:]]'),
  role text not null default 'member' check (role in ('member', 'reviewer', 'admin')),
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  -- Seules la case et sa date sont gardées ; jamais de date de naissance (CA8.4).
  age_ok_le timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Un profil par compte. Le rôle ne se change que par une fonction réservée à l''admin (jalon 5).';

create table public.user_items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cle text not null check (
    char_length(cle) <= 220
    and cle ~ '^(favori|collection|courses|coche|placard|libre|cuisine|table|encours):.+$'
  ),
  v jsonb check (v is null or pg_column_size(v) <= 20000),
  t bigint not null check (t > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, cle)
);

comment on table public.user_items is 'Carnet synchronisé : un élément par ligne, le plus récent (t) l''emporte.';

alter table public.profiles enable row level security;
alter table public.user_items enable row level security;

-- Un compte anonyme (jalon 5 : signaler, noter) n'a ni profil ni carnet synchronisé.
create function public.est_membre() returns boolean
language sql stable set search_path = ''
as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
$$;

create policy "chacun lit son profil" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "chacun crée son profil de membre" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()) and role = 'member' and (select public.est_membre()));
create policy "chacun modifie son profil" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "chacun lit son carnet" on public.user_items
  for select to authenticated using (user_id = (select auth.uid()));
create policy "chacun écrit dans son carnet" on public.user_items
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and (select public.est_membre())
    -- Pas de carnet sur le compte avant la case « 15 ans ou plus » (profil créé, CA8.4).
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()))
  );
create policy "chacun modifie son carnet" on public.user_items
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "chacun efface son carnet" on public.user_items
  for delete to authenticated using (user_id = (select auth.uid()));

-- Droits explicites (la production n'en donne aucun par défaut sur les nouvelles tables).
revoke all on public.profiles, public.user_items from anon, authenticated;
grant select, insert on public.profiles to authenticated;
-- Le rôle et la date de la case ne se modifient pas depuis l'API.
grant update (pseudo, langue, updated_at) on public.profiles to authenticated;
grant select, insert, update, delete on public.user_items to authenticated;

/**
 * Réunit le carnet envoyé (objet « clé » → { v, t }) avec celui du compte, élément par élément :
 * le plus récent l'emporte, jamais la liste entière. Renvoie le carnet complet après fusion.
 * Droits de l'appelant : les règles RLS ci-dessus s'appliquent.
 */
create function public.fusionner_carnet(p_elements jsonb)
returns table (cle text, v jsonb, t bigint)
language plpgsql security invoker set search_path = ''
as $$
#variable_conflict use_column
begin
  if jsonb_typeof(p_elements) <> 'object' then
    raise exception 'carnet attendu sous forme d''objet' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(p_elements)) > 2000 then
    raise exception 'carnet trop grand' using errcode = '54000';
  end if;

  insert into public.user_items as u (user_id, cle, v, t)
  select auth.uid(), e.key, nullif(e.value -> 'v', 'null'::jsonb), (e.value ->> 't')::bigint
  from jsonb_each(p_elements) as e
  where jsonb_typeof(e.value -> 't') = 'number'
  on conflict (user_id, cle) do update
    set v = excluded.v, t = excluded.t, updated_at = now()
    where excluded.t > u.t;

  if (select count(*) from public.user_items i where i.user_id = auth.uid()) > 2000 then
    raise exception 'carnet trop grand' using errcode = '54000';
  end if;

  return query
    select i.cle, i.v, i.t from public.user_items i where i.user_id = auth.uid();
end
$$;

revoke execute on function public.fusionner_carnet(jsonb) from public, anon;
grant execute on function public.fusionner_carnet(jsonb) to authenticated;
revoke execute on function public.est_membre() from public, anon;
grant execute on function public.est_membre() to authenticated;

/**
 * Supprime le compte de la personne connectée, tout de suite et pour de bon (choix de Lisow, J4) :
 * profil et carnet partent avec lui (on delete cascade). Les contributions (jalon 5) resteront,
 * signées « ancien membre ».
 */
create function public.supprimer_mon_compte()
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  delete from auth.users where id = moi;
end
$$;

revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
