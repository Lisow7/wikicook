-- Jalon 6 : durées de conservation (planche J6, D2) et purge de nuit.
--  - session sans compte (signalement, note) : effacée 30 jours après sa dernière activité ;
--  - connexion abandonnée avant la case « 15 ans » : effacée au bout de 24 heures ;
--  - signalement illicite : nom et e-mail effacés 1 an après la décision ;
--  - jetons de rattachement expirés et compteurs de limites de plus de 2 jours.
-- Les signalements et les notes restent, sans lien vers personne : la fiche garde son histoire.

-- 1. Signalements : ils survivent à la personne (compte supprimé ou session effacée).
alter table public.reports alter column user_id drop not null;
alter table public.reports drop constraint reports_user_id_fkey;
alter table public.reports
  add constraint reports_user_id_fkey foreign key (user_id) references auth.users (id) on delete set null;

-- Le code de suivi est tiré de l'identifiant de la personne : gardé ici quand elle disparaît.
alter table public.reports
  add column tracking_code text check (tracking_code is null or tracking_code ~ '^#[0-9A-F]{4}-[0-9A-F]{4}$'),
  add column contact_purged_at timestamptz;

-- Nom et e-mail d'un signalement illicite peuvent être effacés (contact_purged_at) après le délai.
alter table public.reports drop constraint reports_check;
alter table public.reports add constraint reports_check check (
  kind = 'error'
  or (good_faith and illegal_type is not null
      and (contact_purged_at is not null or (reporter_name is not null and reporter_email is not null)))
);

-- 2. Notes : même chose. La clé devient un identifiant ; une seule note par personne et par fiche.
alter table public.ratings drop constraint ratings_pkey;
alter table public.ratings add column id uuid not null default gen_random_uuid() primary key;
alter table public.ratings alter column user_id drop not null;
alter table public.ratings add constraint ratings_recipe_user_key unique (recipe_id, user_id);
alter table public.ratings drop constraint ratings_user_id_fkey;
alter table public.ratings
  add constraint ratings_user_id_fkey foreign key (user_id) references auth.users (id) on delete set null;
drop index if exists public.ratings_user_idx;
create index ratings_user_idx on public.ratings (user_id);

-- 3. La relecture montre le code gardé quand la personne a disparu.
create or replace function public.signalements_relecture()
returns table (
  id uuid, numero bigint, code text, genre text, region text, slug text, titre text, cible text,
  type text, ecrit text, juste text, comment text[], explication text, nom text, email text,
  bonne_foi boolean, bandeau boolean, statut text, reponse text, cree_le timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  admin boolean := public.mon_role() = 'admin';
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select s.id, s.number, coalesce(public.code_suivi(s.user_id), s.tracking_code, '#' || s.number::text),
         s.kind, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug), s.target,
         coalesce(s.error_type, s.illegal_type), s.written, s.correct, s.how, s.explanation,
         case when admin then s.reporter_name end, case when admin then s.reporter_email end,
         s.good_faith, s.warning, s.status, s.reply, s.created_at
    from public.reports s
    left join public.recipes r on r.id = s.recipe_id
    left join public.recipe_versions v on v.id = r.current_version_id
   where s.status in ('received', 'in_progress')
     and (s.kind = 'error' or admin)
   order by s.warning desc, s.created_at;
end
$$;

-- 4. La purge. Lancée chaque nuit par pg_cron, jamais par le site.
create function public.purger_donnees(p_maintenant timestamptz default now())
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  anonymes integer;
  abandons integer;
  contacts integer;
  jetons integer;
  compteurs integer;
  ids uuid[];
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
    'anonymes', anonymes, 'abandons', abandons, 'contacts', contacts,
    'jetons', jetons, 'compteurs', compteurs));
  return jsonb_build_object('anonymes', anonymes, 'abandons', abandons, 'contacts', contacts,
                            'jetons', jetons, 'compteurs', compteurs);
end
$$;

revoke execute on function public.purger_donnees(timestamptz) from public, anon, authenticated;

-- 5. Chaque nuit à 2 h 23 (UTC), dans la base : pas de clé ni de service extérieur.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('purge-de-nuit', '23 2 * * *', 'select public.purger_donnees()');
