-- Comptes inactifs (planche « Mon compte », 2026-12-25) : un compte de membre sans visite depuis 2 ans
-- est effacé, jamais sans un e-mail envoyé au moins 30 jours avant. Revenir sur le site suffit à le
-- garder. Les relecteurs et les administrateurs ne sont pas concernés.

create function public.derniere_visite(p_id uuid) returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select greatest(p.vu_le::timestamptz, u.last_sign_in_at,
                  (select max(coalesce(s.refreshed_at, s.updated_at, s.created_at))
                     from auth.sessions s where s.user_id = p.id))
    from public.profiles p join auth.users u on u.id = p.id
   where p.id = p_id
$$;

-- La tâche quotidienne du site n'a pas de session : elle prouve qui elle est avec la clé CRON_SECRET.
-- La base n'en garde que l'empreinte, posée une fois dans l'éditeur SQL de Supabase :
--   select public.definir_cle_taches('la valeur de CRON_SECRET');
-- Sans elle, aucun e-mail ne part, donc aucun compte inactif n'est effacé.
create table public.task_keys (
  name text primary key check (name = 'taches'),
  digest text not null check (digest ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.task_keys enable row level security;
revoke all on public.task_keys from anon, authenticated;

create function public.definir_cle_taches(p_cle text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if char_length(btrim(coalesce(p_cle, ''))) < 16 then
    raise exception 'clé trop courte' using errcode = '22023';
  end if;
  insert into public.task_keys (name, digest)
  values ('taches', encode(sha256(convert_to(btrim(p_cle), 'UTF8')), 'hex'))
  on conflict (name) do update set digest = excluded.digest, updated_at = now();
end
$$;

create function public.controler_cle_taches(p_cle text) returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.task_keys
                  where digest = encode(sha256(convert_to(coalesce(p_cle, ''), 'UTF8')), 'hex')) then
    raise exception 'clé refusée' using errcode = '42501';
  end if;
end
$$;

-- Qui prévenir aujourd'hui (50 au plus) : 2 ans sans visite dans 30 jours ou moins, et pas encore
-- prévenu depuis sa dernière visite.
create function public.inactifs_a_prevenir(p_cle text)
returns table (id uuid, email text, langue text, avant_le date)
language plpgsql stable security definer set search_path = ''
as $$
begin
  -- Pas encore de clé : la tâche n'est pas branchée, ce n'est pas une erreur.
  if not exists (select 1 from public.task_keys) then return; end if;
  perform public.controler_cle_taches(p_cle);
  return query
  select p.id, u.email::text, p.langue,
         greatest(a.vu + interval '2 years', now() + interval '30 days')::date
    from public.profiles p
    join auth.users u on u.id = p.id
    cross join lateral (select public.derniere_visite(p.id) as vu) a
   where p.role = 'member' and coalesce(u.email, '') <> ''
     and a.vu < now() + interval '30 days' - interval '2 years'
     and (p.inactif_averti_le is null or p.inactif_averti_le < a.vu)
   order by a.vu
   limit 50;
end
$$;

-- Noté seulement une fois l'e-mail accepté par le service d'envoi : un échec est retenté demain.
create function public.inactif_prevenu(p_cle text, p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.controler_cle_taches(p_cle);
  update public.profiles set inactif_averti_le = now() where id = p_id;
end
$$;

-- La purge de nuit, avec les comptes inactifs en plus (le reste est inchangé).
create or replace function public.purger_donnees(p_maintenant timestamptz default now())
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  anonymes integer;
  abandons integer;
  inactifs integer := 0;
  contacts integer;
  jetons integer;
  compteurs integer;
  ids uuid[];
  un uuid;
begin
  -- Sessions sans compte inactives depuis 30 jours (dernière connexion ou dernier rafraîchissement).
  select coalesce(array_agg(u.id), '{}') into ids
      from auth.users u
     where u.is_anonymous
       and greatest(u.created_at, coalesce(u.last_sign_in_at, u.created_at),
                    coalesce((select max(coalesce(s.refreshed_at, s.updated_at, s.created_at))
                                from auth.sessions s where s.user_id = u.id), u.created_at))
           < p_maintenant - interval '30 days';
  update public.reports r set tracking_code = public.code_suivi(r.user_id)
   where r.user_id = any (ids) and r.tracking_code is null;
  delete from auth.users where id = any (ids);
  get diagnostics anonymes = row_count;

  -- Connexion commencée (Google, Discord, e-mail) mais compte jamais créé (case « 15 ans »).
  delete from auth.users u
   where not u.is_anonymous
     and u.created_at < p_maintenant - interval '24 hours'
     and not exists (select 1 from public.profiles p where p.id = u.id);
  get diagnostics abandons = row_count;

  -- Membres sans visite depuis 2 ans, prévenus il y a 30 jours au moins et pas revenus depuis.
  for un in
    select p.id
      from public.profiles p
      cross join lateral (select public.derniere_visite(p.id) as vu) a
     where p.role = 'member'
       and p.inactif_averti_le <= p_maintenant - interval '30 days'
       and a.vu < p.inactif_averti_le
       and a.vu < p_maintenant - interval '2 years'
  loop
    perform public.effacer_compte(un, 'inactif');
    inactifs := inactifs + 1;
  end loop;

  -- Signalements illicites : le contact n'est gardé qu'un an après la décision (preuve, DSA).
  update public.reports
     set reporter_name = null, reporter_email = null, contact_purged_at = p_maintenant
   where kind = 'illegal' and contact_purged_at is null
     and decided_at < p_maintenant - interval '1 year';
  get diagnostics contacts = row_count;

  delete from public.anon_claims where expires_at < p_maintenant;
  get diagnostics jetons = row_count;
  delete from public.rate_counters where window_start < p_maintenant - interval '2 days';
  get diagnostics compteurs = row_count;

  insert into public.audit_log (actor_id, action, target, details)
  values (null, 'purge', null, jsonb_build_object(
    'anonymes', anonymes, 'abandons', abandons, 'inactifs', inactifs, 'contacts', contacts,
    'jetons', jetons, 'compteurs', compteurs));
  return jsonb_build_object('anonymes', anonymes, 'abandons', abandons, 'inactifs', inactifs,
                            'contacts', contacts, 'jetons', jetons, 'compteurs', compteurs);
end
$$;

revoke execute on function public.derniere_visite(uuid),
  public.definir_cle_taches(text), public.controler_cle_taches(text),
  public.inactifs_a_prevenir(text), public.inactif_prevenu(text, uuid)
  from public, anon, authenticated;
-- Ouvertes sans session, mais fermées par la clé.
grant execute on function public.inactifs_a_prevenir(text), public.inactif_prevenu(text, uuid)
  to anon, authenticated;
