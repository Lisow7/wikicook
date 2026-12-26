-- Garder la main sur le site (planche « Garder la main sur WikiCook ») : avertir, suspendre ou renommer
-- un compte, masquer une version, retirer une recette, mettre les contributions en pause, annoncer.
--
-- Tout est réservé à l'administrateur et noté au journal. Rien n'est détruit : chaque geste se défait.
-- Une suspension bloque l'écriture, jamais la lecture, le carnet, le signalement d'un contenu illicite
-- ni la suppression du compte. Elle se contrôle ici : fermer la connexion ne ferme pas les sessions.
--
-- Erreurs propres au site : WK001 (contributions en pause) et WK002 (compte suspendu).

-- ---------- 1. Ce qui est retiré ou masqué ----------

alter table public.recipes
  add column withdrawn_at timestamptz,
  add column withdrawn_reason text
    check (withdrawn_reason in ('donnees', 'copie', 'sante', 'haine', 'publicite')),
  add constraint recipes_withdrawn check ((withdrawn_at is null) = (withdrawn_reason is null));
alter table public.recipe_versions
  add column hidden_at timestamptz,
  add column hidden_reason text
    check (hidden_reason in ('donnees', 'copie', 'sante', 'haine', 'publicite')),
  add constraint recipe_versions_hidden check ((hidden_at is null) = (hidden_reason is null));

-- L'API de la base se lit sans passer par le site : ce qui est retiré disparaît donc aussi d'ici.
drop policy "recettes lisibles par tous" on public.recipes;
create policy "recettes en ligne lisibles par tous" on public.recipes
  for select to anon, authenticated using (withdrawn_at is null);
drop policy "versions lisibles par tous" on public.recipe_versions;
create policy "versions en ligne lisibles par tous" on public.recipe_versions
  for select to anon, authenticated
  using (hidden_at is null and exists (select 1 from public.recipes r where r.id = recipe_id));

-- Une recette retirée ne revient pas dans la recherche, même après un import des fiches.
create function public.ignorer_recette_retiree() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.kind = 'recette' and exists (
    select 1 from public.recipes r where r.slug = new.slug and r.withdrawn_at is not null) then
    return null;
  end if;
  return new;
end
$$;
create trigger search_entries_retirees before insert on public.search_entries
  for each row execute function public.ignorer_recette_retiree();

-- ---------- 2. Les réglages du site ----------

create table public.site_settings (
  id boolean primary key default true check (id),
  contributions text not null default 'open' check (contributions in ('open', 'review', 'paused')),
  notice_fr text check (char_length(notice_fr) between 3 and 120),
  notice_en text check (char_length(notice_en) between 3 and 120),
  -- Une page du site, écrite en français (« /conditions ») : le site trouve l'adresse anglaise.
  notice_link text check (notice_link ~ '^/[a-z0-9/-]{0,120}$'),
  notice_at timestamptz,
  notice_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((notice_at is null) = (notice_fr is null) and (notice_at is null) = (notice_en is null)
         and (notice_at is null) = (notice_until is null))
);
insert into public.site_settings default values;
create trigger site_settings_maj before update on public.site_settings
  for each row execute function public.maj_updated_at();
alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;

-- ---------- 3. Ce qui est décidé pour une personne ----------

-- Une ligne par décision : la personne la lit, et peut la contester une fois pendant 180 jours.
create table public.account_measures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('warning', 'suspension', 'rename', 'hidden', 'withdrawn')),
  reason text check (reason in ('publicite', 'insultes', 'degradations', 'signalements',
                                'donnees', 'copie', 'sante', 'haine')),
  message text check (char_length(message) between 3 and 1000),
  old_name text,
  recipe_id uuid references public.recipes (id) on delete cascade,
  version_id uuid references public.recipe_versions (id) on delete cascade,
  ends_at timestamptz,
  lifted_at timestamptz,
  read_at timestamptz,
  appeal text check (char_length(appeal) between 3 and 1000),
  appealed_at timestamptz,
  appeal_reply text check (char_length(appeal_reply) between 3 and 1000),
  appeal_closed_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index account_measures_user_idx on public.account_measures (user_id, created_at desc);
create index account_measures_decided_by_idx on public.account_measures (decided_by);
create index account_measures_recipe_idx on public.account_measures (recipe_id);
create index account_measures_version_idx on public.account_measures (version_id);
create index account_measures_appeal_idx on public.account_measures (appealed_at)
  where appealed_at is not null and appeal_closed_at is null;
create trigger account_measures_maj before update on public.account_measures
  for each row execute function public.maj_updated_at();

-- Suspension levée, version ou recette remise : il n'y a plus rien à contester.
create function public.clore_recours() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.appeal_closed_at := coalesce(new.appeal_closed_at, now());
  return new;
end
$$;
create trigger account_measures_recours before update of lifted_at on public.account_measures
  for each row when (new.lifted_at is not null and new.appealed_at is not null)
  execute function public.clore_recours();
revoke execute on function public.clore_recours() from public, anon, authenticated;

alter table public.account_measures enable row level security;
revoke all on public.account_measures from public, anon, authenticated;

create function public.est_suspendu(p_compte uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.account_measures m
                  where m.user_id = p_compte and m.kind = 'suspension' and m.lifted_at is null
                    and (m.ends_at is null or m.ends_at > now()))
$$;

create function public.exiger_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.mon_role() <> 'admin' then
    raise exception 'réservé à l''administrateur' using errcode = '42501';
  end if;
end
$$;

-- Le même contrôle pour tout ce qu'une personne écrit sur le site, quel que soit le chemin.
-- `pause` : bloqué aussi quand les contributions sont en pause.
create function public.controler_ecriture() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then return new; end if;
  if public.est_suspendu(auth.uid()) then
    raise exception 'compte suspendu' using errcode = 'WK002';
  end if;
  if tg_nargs > 0 and public.mon_role() <> 'admin'
     and exists (select 1 from public.site_settings where contributions = 'paused') then
    raise exception 'contributions en pause' using errcode = 'WK001';
  end if;
  return new;
end
$$;
create trigger proposals_ecriture before insert on public.proposals
  for each row execute function public.controler_ecriture('pause');
create trigger recipe_requests_ecriture before insert on public.recipe_requests
  for each row execute function public.controler_ecriture('pause');
create trigger recipe_request_votes_ecriture before insert on public.recipe_request_votes
  for each row execute function public.controler_ecriture();
create trigger ratings_ecriture before insert or update of stars on public.ratings
  for each row execute function public.controler_ecriture();
-- Un contenu illicite se signale toujours (DSA).
create trigger reports_ecriture before insert on public.reports
  for each row when (new.kind = 'error') execute function public.controler_ecriture();
create trigger profiles_ecriture before update of pseudo on public.profiles
  for each row when (new.pseudo is distinct from old.pseudo and new.role = 'member')
  execute function public.controler_ecriture();

-- Un nom retiré par l'administrateur ne se reprend pas.

create or replace function public.refuser_nom_reserve() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.role = 'member' and public.nom_reserve(new.pseudo)
     and (tg_op = 'INSERT' or new.pseudo is distinct from old.pseudo) then
    raise exception 'nom réservé à l''équipe du site' using errcode = '23514';
  end if;
  if exists (select 1 from public.account_measures m
              where m.user_id = new.id and m.kind = 'rename' and m.lifted_at is null
                and public.normaliser(m.old_name) = public.normaliser(new.pseudo)) then
    raise exception 'ce nom a été retiré' using errcode = '23514';
  end if;
  return new;
end
$$;

-- ---------- 4. « Tout relire » et fiches retirées, dans les fonctions existantes ----------

create function public.tout_relire() returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.mon_role() <> 'admin'
     and exists (select 1 from public.site_settings where contributions = 'review')
$$;

create or replace function public.proposer_modification(
  p_recette uuid, p_base uuid, p_contenu jsonb, p_sources jsonb, p_motif text
) returns table (proposal_id uuid, status text, version_id uuid, categories text[], alerts jsonb)
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  prof record;
  rec record;
  avant jsonb;
  cl record;
  prop uuid;
  ver uuid;
  verifiee boolean;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into prof from public.profiles where id = moi;
  if not found or prof.regles_ok_le is null then
    raise exception 'acceptez d''abord les règles de la communauté' using errcode = '42501';
  end if;
  perform public.consommer_limite('modifier', case when public.compte_recent(prof.created_at, prof.role) then 10 else 60 end, interval '1 hour');

  select * into rec from public.recipes where id = p_recette for update;
  if not found or rec.withdrawn_at is not null then
    raise exception 'fiche inconnue' using errcode = 'P0002';
  end if;
  if rec.current_version_id is distinct from p_base then
    raise exception 'la fiche a changé depuis le début de votre modification' using errcode = '40001';
  end if;
  perform public.verifier_contenu(p_contenu);
  if (p_contenu ->> 'slug') is distinct from rec.slug or (p_contenu ->> 'region') is distinct from rec.region_id then
    raise exception 'l''adresse et la région d''une fiche ne se changent pas ici' using errcode = '22023';
  end if;
  if jsonb_typeof(p_sources) <> 'array' or jsonb_array_length(p_sources) not between 1 and 20 then
    raise exception 'au moins une source' using errcode = '22023';
  end if;

  select content into avant from public.recipe_versions where id = p_base;
  -- Compte de moins de 7 jours : pas de nouveau lien vers un autre site (CA9.1b, planche J5).
  -- Les sources déjà présentes restent modifiables.
  if public.compte_recent(prof.created_at, prof.role) and exists (
    select 1 from jsonb_array_elements(p_sources) s
    where coalesce(s ->> 'url', '') <> ''
      and (s ->> 'url') not in (
        select coalesce(b ->> 'url', '')
        from public.recipe_versions v, jsonb_array_elements(coalesce(v.sources, '[]')) b
        where v.id = p_base)
  ) then
    raise exception 'un compte de moins de 7 jours ne peut pas ajouter de lien' using errcode = '22023';
  end if;
  if avant = p_contenu and avant -> 'sources' = p_sources then
    raise exception 'rien n''a changé' using errcode = '22023';
  end if;

  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if public.compte_recent(prof.created_at, prof.role) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
    if cl.urgency = 4 then cl.urgency := 3; end if;
  end if;
  if public.tout_relire() then
    cl.categories := array_append(cl.categories, 'tout_relire');
    if cl.urgency = 4 then cl.urgency := 3; end if;
  end if;

  insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources,
                                categories, alerts, urgency)
  values (p_recette, p_base, moi, btrim(p_motif), p_contenu, p_sources,
          cl.categories, cl.alerts, cl.urgency)
  returning id into prop;

  if cardinality(cl.categories) = 0 then
    -- Petite correction : publiée tout de suite. Une fiche vérifiée le reste.
    select v.verified into verifiee from public.recipe_versions v where v.id = p_base;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p_recette, moi, btrim(p_motif), p_contenu, p_sources, public.empreinte(p_contenu || jsonb_build_object('sources', p_sources, 'proposition', prop)),
            coalesce(verifiee, false), prop)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver where id = prop;
    perform public.appliquer_version(ver);
  else
    perform public.recalculer_statut(p_recette);
  end if;

  proposal_id := prop;
  status := case when ver is null then 'pending' else 'published' end;
  version_id := ver;
  categories := cl.categories;
  alerts := cl.alerts;
  return next;
end
$$;

create or replace function public.apercu_modification(p_recette uuid, p_contenu jsonb)
returns table (categories text[], alerts jsonb, urgency smallint)
language plpgsql stable security definer set search_path = ''
as $$
declare
  rec record;
  avant jsonb;
  cl record;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into rec from public.recipes where id = p_recette;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  select content into avant from public.recipe_versions where id = rec.current_version_id;
  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if exists (select 1 from public.profiles p where p.id = auth.uid() and public.compte_recent(p.created_at, p.role)) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
  end if;
  if public.tout_relire() then
    cl.categories := array_append(cl.categories, 'tout_relire');
  end if;
  categories := cl.categories;
  alerts := cl.alerts;
  urgency := cl.urgency;
  return next;
end
$$;

create or replace function public.decider_proposition(p_id uuid, p_decision text, p_motif text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  p record;
  rec record;
  ver uuid;
  garde boolean;
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  if p_decision not in ('validated', 'asked', 'refused') then
    raise exception 'décision inconnue' using errcode = '22023';
  end if;
  if p_decision <> 'validated' and char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into p from public.proposals where id = p_id for update;
  if not found or p.status not in ('pending', 'asked') then
    raise exception 'proposition introuvable ou déjà traitée' using errcode = 'P0002';
  end if;
  select * into rec from public.recipes where id = p.recipe_id for update;

  -- Le trigger refuse ici une auto-relecture interdite, avant tout changement.
  insert into public.reviews (proposal_id, reviewer_id, decision, reason)
  values (p_id, auth.uid(), p_decision, nullif(btrim(coalesce(p_motif, '')), ''));

  if p_decision = 'validated' then
    if rec.current_version_id is distinct from p.base_version_id then
      raise exception 'la fiche a changé depuis cette proposition' using errcode = '40001';
    end if;
    -- Relue pour autre chose que « compte récent » (allergène, cuisson, dose…) : la fiche entière est
    -- à vérifier de nouveau. Sinon elle garde son état.
    select v.verified and p.categories <@ array['nouveau_compte', 'tout_relire'] into garde
      from public.recipe_versions v where v.id = p.base_version_id;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p.recipe_id, p.author_id, p.reason, p.content, p.sources,
            public.empreinte(p.content || jsonb_build_object('sources', p.sources, 'proposition', p_id)),
            garde, p_id)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver, decided_by = auth.uid(),
           decided_at = now(), decision_reason = nullif(btrim(coalesce(p_motif, '')), '')
     where id = p_id;
    perform public.appliquer_version(ver);
  else
    update public.proposals set status = case p_decision when 'asked' then 'asked' else 'refused' end,
           decided_by = auth.uid(), decided_at = now(), decision_reason = btrim(p_motif)
     where id = p_id;
    perform public.recalculer_statut(p.recipe_id);
  end if;

  perform public.journaliser('proposition_' || p_decision, p_id::text,
    jsonb_build_object('fiche', rec.slug, 'auto', p.author_id = auth.uid()));
  return ver;
end
$$;

create or replace function public.restaurer_version(p_version uuid, p_motif text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
  ver uuid;
begin
  if not public.est_relecteur() then raise exception 'réservé aux relecteurs' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into v from public.recipe_versions where id = p_version;
  if not found or v.hidden_at is not null
     or exists (select 1 from public.recipes r where r.id = v.recipe_id and r.withdrawn_at is not null) then
    raise exception 'version inconnue' using errcode = 'P0002';
  end if;
  perform 1 from public.recipes where id = v.recipe_id for update;
  insert into public.reviews (version_id, reviewer_id, decision, reason)
  values (p_version, auth.uid(), 'restored', btrim(p_motif));
  insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified)
  values (v.recipe_id, auth.uid(), btrim(p_motif), v.content, v.sources,
          public.empreinte(v.content || jsonb_build_object('sources', v.sources, 'restauree', now())), false)
  returning id into ver;
  perform public.appliquer_version(ver);
  perform public.journaliser('version_restauree', p_version::text, jsonb_build_object('nouvelle', ver));
  return ver;
end
$$;

create or replace function public.fiches_a_verifier()
returns table (
  recette uuid, version uuid, region text, slug text, titre text,
  numero integer, sources integer, depuis timestamptz, a_moi boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select r.id, v.id, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug),
         (select count(*)::integer from public.recipe_versions w
           where w.recipe_id = r.id and w.created_at <= v.created_at),
         jsonb_array_length(v.sources),
         v.created_at,
         v.author_id is not distinct from auth.uid()
    from public.recipes r
    join public.recipe_versions v on v.id = r.current_version_id
   where not v.verified and r.withdrawn_at is null
   order by v.created_at, r.slug;
end
$$;

create or replace function public.publiees_sans_relecture()
returns table (
  id uuid, region text, slug text, titre text, auteur text, publiee_le timestamptz,
  version_avant uuid, actuelle boolean, a_moi boolean, avant jsonb, apres jsonb
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select p.id, r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug),
         coalesce(pr.pseudo, 'ancien membre'), v.created_at,
         b.id, r.current_version_id = v.id,
         p.author_id is not distinct from auth.uid(),
         b.content, v.content
    from public.proposals p
    join public.recipes r on r.id = p.recipe_id
    join public.recipe_versions v on v.id = p.version_id
    join public.recipe_versions b on b.id = p.base_version_id
    left join public.profiles pr on pr.id = p.author_id
   where p.status = 'published' and v.hidden_at is null and r.withdrawn_at is null
     and v.created_at > now() - interval '7 days'
     and not exists (select 1 from public.reviews w where w.proposal_id = p.id)
     and not exists (
       select 1 from public.recipe_versions s
        where s.recipe_id = p.recipe_id and s.created_at > v.created_at
          and (s.content = b.content or (s.verified and s.proposal_id is null)))
   order by v.created_at desc
   limit 20;
end
$$;

create or replace function public.version_fiche(p_version uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select content from public.recipe_versions v
   where v.id = p_version and v.hidden_at is null
     and exists (select 1 from public.recipes r where r.id = v.recipe_id and r.withdrawn_at is null)
$$;

-- L'historique garde la ligne d'une version masquée (auteur, date, motif du retrait), sans son texte.
drop function public.historique_fiche(text, text);
create function public.historique_fiche(p_region text, p_slug text)
returns table (
  genre text, id uuid, numero integer, cree_le timestamptz, auteur text, importee boolean,
  motif text, verifiee boolean, courante boolean, statut text, masquee text
)
language sql stable security definer set search_path = ''
as $$
  with r as (
    select id, current_version_id from public.recipes
     where region_id = p_region and slug = p_slug and withdrawn_at is null
  ), v as (
    select v.*, row_number() over (order by v.created_at, v.id)::integer as n
      from public.recipe_versions v join r on r.id = v.recipe_id
  )
  select 'version', v.id, v.n, v.created_at, pr.pseudo,
         v.author_id is null and v.reason like 'Import%',
         case when v.hidden_at is null then v.reason end, v.verified,
         v.id = (select current_version_id from r), null, v.hidden_reason
    from v left join public.profiles pr on pr.id = v.author_id
  union all
  select 'proposition', null, null, p.created_at, null, false, null, false, false, p.status, null
    from public.proposals p join r on r.id = p.recipe_id
   where p.status in ('pending', 'asked')
  order by 4 desc
$$;

create or replace function public.mes_donnees() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'compte', jsonb_build_object(
      'id', u.id, 'email', u.email, 'cree_le', u.created_at, 'derniere_connexion', u.last_sign_in_at,
      'recu_du_fournisseur', u.raw_user_meta_data),
    'connexions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'fournisseur', i.provider, 'email', i.email, 'ajoutee_le', i.created_at,
               'derniere_utilisation', i.last_sign_in_at, 'recu', i.identity_data) order by i.created_at)
        from auth.identities i where i.user_id = u.id), '[]'::jsonb),
    'sessions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'ouverte_le', s.created_at, 'derniere_utilisation', coalesce(s.refreshed_at, s.updated_at))
               order by s.created_at)
        from auth.sessions s where s.user_id = u.id), '[]'::jsonb),
    'profil', (
      select jsonb_build_object(
               'pseudo', p.pseudo, 'langue', p.langue, 'role', p.role, 'cree_le', p.created_at,
               'quinze_ans_le', p.age_ok_le, 'regles_acceptees_le', p.regles_ok_le,
               'derniere_visite', p.vu_le, 'averti_inactif_le', p.inactif_averti_le,
               'emails', jsonb_build_object('signalement', p.avis_signalement,
                                            'modifications', p.avis_modifications))
        from public.profiles p where p.id = u.id),
    'carnet', coalesce((
      select jsonb_agg(jsonb_build_object('cle', i.cle, 'v', i.v, 't', i.t, 'updated_at', i.updated_at)
                       order by i.cle)
        from public.user_items i where i.user_id = u.id), '[]'::jsonb),
    'modifications', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', x.id, 'region', r.region_id, 'slug', r.slug,
               'titre', coalesce(x.content ->> 'titre', r.slug), 'statut', x.status, 'motif', x.reason,
               'reponse', x.decision_reason, 'contestation', x.appeal, 'contestee_le', x.appealed_at,
               'cree_le', x.created_at, 'decidee_le', x.decided_at,
               'contenu', x.content, 'sources', x.sources) order by x.created_at)
        from public.proposals x join public.recipes r on r.id = x.recipe_id
       where x.author_id = u.id), '[]'::jsonb),
    'signalements', coalesce((
      select jsonb_agg(jsonb_build_object(
               'numero', s.number, 'genre', s.kind, 'region', r.region_id, 'slug', r.slug,
               'endroit', s.target, 'type', coalesce(s.error_type, s.illegal_type), 'ecrit', s.written,
               'juste', s.correct, 'comment', to_jsonb(s.how), 'explication', s.explanation,
               'nom', s.reporter_name, 'email', s.reporter_email, 'statut', s.status, 'reponse', s.reply,
               'contestation', s.appeal, 'contestee_le', s.appealed_at,
               'cree_le', s.created_at, 'decide_le', s.decided_at) order by s.created_at)
        from public.reports s left join public.recipes r on r.id = s.recipe_id
       where s.user_id = u.id), '[]'::jsonb),
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
               'region', r.region_id, 'slug', r.slug, 'etoiles', n.stars, 'motifs', to_jsonb(n.reasons),
               'cree_le', n.created_at, 'modifiee_le', n.updated_at) order by n.created_at)
        from public.ratings n join public.recipes r on r.id = n.recipe_id
       where n.user_id = u.id), '[]'::jsonb),
    'relectures', coalesce((
      select jsonb_agg(jsonb_build_object(
               'decision', w.decision, 'motif', w.reason, 'le', w.created_at) order by w.created_at)
        from public.reviews w where w.reviewer_id = u.id), '[]'::jsonb),
    'decisions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'genre', m.kind, 'motif', m.reason, 'message', m.message, 'ancien_nom', m.old_name,
               'le', m.created_at, 'lue_le', m.read_at, 'jusqu_au', m.ends_at, 'levee_le', m.lifted_at,
               'contestation', m.appeal, 'contestee_le', m.appealed_at,
               'reponse', m.appeal_reply, 'reponse_le', m.appeal_closed_at) order by m.created_at)
        from public.account_measures m where m.user_id = u.id), '[]'::jsonb),
    'journal', coalesce((
      select jsonb_agg(jsonb_build_object('action', a.action, 'le', a.created_at) order by a.id)
        from public.audit_log a where a.actor_id = u.id), '[]'::jsonb))
    from auth.users u
   where u.id = auth.uid() and not coalesce(u.is_anonymous, false)
$$;

create or replace function public.contester(p_genre text, p_id uuid, p_texte text) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  texte text := btrim(coalesce(p_texte, ''));
  fiche uuid;
  fil text;
begin
  if auth.uid() is null then raise exception 'session requise' using errcode = '42501'; end if;
  if p_genre not in ('proposition', 'signalement', 'mesure') or char_length(texte) not between 3 and 1000 then
    raise exception 'dites pourquoi, en 3 à 1000 caractères' using errcode = '22023';
  end if;
  perform public.consommer_limite('contester', 5, interval '1 day');
  if p_genre = 'proposition' then
    update public.proposals set status = 'pending', appeal = texte, appealed_at = now()
     where id = p_id and author_id = auth.uid() and status = 'refused' and appealed_at is null
       and decided_at > now() - interval '180 days'
    returning recipe_id into fiche;
  elsif p_genre = 'mesure' then
    update public.account_measures set appeal = texte, appealed_at = now(), read_at = coalesce(read_at, now())
     where id = p_id and user_id = auth.uid() and lifted_at is null and appealed_at is null
       and created_at > now() - interval '180 days'
    returning id into fiche;
  else
    update public.reports set status = 'received', appeal = texte, appealed_at = now()
     where id = p_id and user_id = auth.uid() and status = 'refused' and appealed_at is null
       and decided_at > now() - interval '180 days'
    returning id, discord_thread_id into fiche, fil;
  end if;
  if fiche is null then
    raise exception 'rien à contester' using errcode = 'P0002';
  end if;
  perform public.journaliser(p_genre || '_contestation', p_id::text, '{}'::jsonb);
  return fil;
end
$$;

create or replace function public.resume_relecture()
returns table (
  propositions integer, signalements integer, contestations integer, demandes integer,
  depuis timestamptz
)
language sql stable security definer set search_path = ''
as $$
  with attente as (
    select 'p' as genre, p.appealed_at is not null as contestee, coalesce(p.appealed_at, p.created_at) as le
      from public.proposals p where p.status = 'pending'
    union all
    select 's', s.appealed_at is not null, coalesce(s.appealed_at, s.created_at)
      from public.reports s where s.status in ('received', 'in_progress')
    union all
    select 'm', true, m.appealed_at from public.account_measures m
     where m.appealed_at is not null and m.appeal_closed_at is null
    union all
    select 'd', false, d.created_at
      from public.recipe_requests d
     where d.status = 'pending' and public.recette_nommee(d.name_key) is null
  )
  select count(*) filter (where genre = 'p' and not contestee)::integer,
         count(*) filter (where genre = 's' and not contestee)::integer,
         count(*) filter (where contestee)::integer,
         count(*) filter (where genre = 'd')::integer,
         min(le)
    from attente
$$;

-- ---------- 5. Ce que lit le site ----------

-- Sans compte : l'état des contributions et l'annonce, tant qu'elle n'est pas finie.
create function public.etat_du_site()
returns table (contributions text, annonce_fr text, annonce_en text, lien text,
               publiee_le timestamptz, jusqu_au timestamptz)
language sql stable security definer set search_path = ''
as $$
  select s.contributions, a.notice_fr, a.notice_en, a.notice_link, a.notice_at, a.notice_until
    from public.site_settings s
    left join public.site_settings a on a.id = s.id and a.notice_until > now()
$$;

-- Sans compte : l'adresse d'une recette retirée marche encore, et dit pourquoi elle n'est plus là.
create function public.recettes_retirees()
returns table (region text, slug text, titre text, motif text, le timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug), r.withdrawn_reason, r.withdrawn_at
    from public.recipes r left join public.recipe_versions v on v.id = r.current_version_id
   where r.withdrawn_at is not null
   order by r.withdrawn_at desc
$$;

-- Le numéro d'une version, comme dans l'Historique.
create function public.numero_version(p_version uuid) returns integer
language sql stable security definer set search_path = ''
as $$
  select count(*)::integer from public.recipe_versions v
    join public.recipe_versions w on w.recipe_id = v.recipe_id
     and (w.created_at, w.id) <= (v.created_at, v.id)
   where v.id = p_version
$$;

-- Ce que la personne lit dans « Ma participation » : les décisions qui la concernent.
create function public.mes_mesures()
returns table (id uuid, genre text, motif text, message text, region text, slug text, titre text,
               numero integer, le timestamptz, fin timestamptz, levee_le timestamptz, lue boolean,
               contestation text, contestable boolean, contestable_jusqu_au timestamptz,
               reponse text, repondu_le timestamptz)
language sql stable security definer set search_path = ''
as $$
  select m.id, m.kind, m.reason, m.message, r.region_id, r.slug,
         coalesce(w.content ->> 'titre', c.content ->> 'titre', r.slug),
         case when m.version_id is not null then public.numero_version(m.version_id) end,
         m.created_at, m.ends_at, m.lifted_at, m.read_at is not null, m.appeal,
         m.appealed_at is null and m.lifted_at is null and m.created_at > now() - interval '180 days',
         m.created_at + interval '180 days', m.appeal_reply, m.appeal_closed_at
    from public.account_measures m
    left join public.recipes r on r.id = m.recipe_id
    left join public.recipe_versions w on w.id = m.version_id
    left join public.recipe_versions c on c.id = r.current_version_id
   where auth.uid() is not null and m.user_id = auth.uid()
   order by m.created_at desc
   limit 100
$$;

create function public.lire_mesure(p_id uuid) returns void
language sql security definer set search_path = ''
as $$
  update public.account_measures set read_at = now()
   where id = p_id and user_id = auth.uid() and read_at is null
$$;

-- ---------- 6. Les gestes de l'administrateur ----------

create function public.regler_contributions(p_etat text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  if coalesce(p_etat, '') not in ('open', 'review', 'paused') then
    raise exception 'état inconnu' using errcode = '22023';
  end if;
  update public.site_settings set contributions = p_etat;
  perform public.journaliser('contributions', null, jsonb_build_object('etat', p_etat));
end
$$;

-- Sans texte : l'annonce s'enlève.
create function public.publier_annonce(p_fr text, p_en text, p_lien text, p_fin timestamptz) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  if p_fr is null then
    update public.site_settings
       set notice_fr = null, notice_en = null, notice_link = null, notice_at = null, notice_until = null;
    perform public.journaliser('annonce_enlevee', null);
    return;
  end if;
  if char_length(btrim(p_fr)) < 3 or char_length(btrim(coalesce(p_en, ''))) < 3
     or p_fin is null or p_fin <= now() then
    raise exception 'annonce incomplète' using errcode = '22023';
  end if;
  update public.site_settings
     set notice_fr = btrim(p_fr), notice_en = btrim(p_en), notice_link = nullif(btrim(p_lien), ''),
         notice_at = now(), notice_until = p_fin;
  perform public.journaliser('annonce', null, jsonb_build_object('texte', btrim(p_fr), 'fin', p_fin));
end
$$;

-- Personne ne se sanctionne soi-même, ni un autre administrateur.
create function public.compte_visable(p_compte uuid) returns void
language plpgsql stable security definer set search_path = ''
as $$
declare
  r text;
begin
  perform public.exiger_admin();
  select role into r from public.profiles where id = p_compte;
  if not found then raise exception 'compte introuvable' using errcode = 'P0002'; end if;
  if r = 'admin' then raise exception 'compte administrateur' using errcode = '55000'; end if;
end
$$;

create function public.avertir_compte(p_compte uuid, p_message text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  m uuid;
begin
  perform public.compte_visable(p_compte);
  if char_length(btrim(coalesce(p_message, ''))) not between 3 and 1000 then
    raise exception 'un message est obligatoire' using errcode = '22023';
  end if;
  insert into public.account_measures (user_id, kind, message, decided_by)
  values (p_compte, 'warning', btrim(p_message), auth.uid()) returning id into m;
  perform public.journaliser('compte_averti', p_compte::text);
  return m;
end
$$;

-- `p_jours` vide : sans date de fin. `p_retirer` : ses propositions en attente sont refusées.
create function public.suspendre_compte(p_compte uuid, p_motif text, p_jours integer, p_retirer boolean)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  m uuid;
  n integer := 0;
begin
  perform public.compte_visable(p_compte);
  if coalesce(p_motif, '') not in ('publicite', 'insultes', 'degradations', 'signalements')
     or p_jours not between 1 and 365 then
    raise exception 'motif ou durée inconnus' using errcode = '22023';
  end if;
  -- Un relecteur suspendu ne relit plus.
  update public.profiles set role = 'member' where id = p_compte and role = 'reviewer';
  update public.account_measures set lifted_at = now()
   where user_id = p_compte and kind = 'suspension' and lifted_at is null;
  insert into public.account_measures (user_id, kind, reason, ends_at, decided_by)
  values (p_compte, 'suspension', p_motif, now() + make_interval(days => p_jours), auth.uid())
  returning id into m;
  if p_retirer then
    update public.proposals
       set status = 'refused', decided_by = auth.uid(), decided_at = now(),
           decision_reason = 'Compte suspendu.'
     where author_id = p_compte and status in ('pending', 'asked');
    get diagnostics n = row_count;
  end if;
  perform public.journaliser('compte_suspendu', p_compte::text,
    jsonb_build_object('motif', p_motif, 'jours', p_jours, 'propositions', n));
  return m;
end
$$;

create function public.lever_suspension(p_compte uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  m uuid;
begin
  perform public.exiger_admin();
  update public.account_measures set lifted_at = now(), decided_by = auth.uid()
   where user_id = p_compte and kind = 'suspension' and lifted_at is null
     and (ends_at is null or ends_at > now())
  returning id into m;
  if m is null then raise exception 'pas de suspension' using errcode = 'P0002'; end if;
  perform public.journaliser('suspension_levee', p_compte::text);
  return m;
end
$$;

-- L'ancien nom disparaît partout : les pages lisent toujours le nom actuel du profil.
create function public.renommer_compte(p_compte uuid, p_nom text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  m uuid;
  ancien text;
  nom text := btrim(regexp_replace(coalesce(p_nom, ''), '\s+', ' ', 'g'));
begin
  perform public.compte_visable(p_compte);
  select pseudo into ancien from public.profiles where id = p_compte for update;
  if char_length(nom) not between 1 and 40 or nom = ancien then
    raise exception 'nom refusé' using errcode = '22023';
  end if;
  insert into public.account_measures (user_id, kind, old_name, decided_by)
  values (p_compte, 'rename', ancien, auth.uid()) returning id into m;
  update public.profiles set pseudo = nom where id = p_compte;
  perform public.journaliser('compte_renomme', p_compte::text);
  return m;
end
$$;

-- Masque une version. Si elle est en ligne, celle d'avant la remplace. Renvoie le numéro en ligne.
create function public.masquer_version(p_version uuid, p_motif text)
returns table (mesure uuid, en_ligne integer)
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
  rec record;
  avant uuid;
begin
  perform public.exiger_admin();
  if coalesce(p_motif, '') not in ('donnees', 'copie', 'sante', 'haine', 'publicite') then
    raise exception 'motif inconnu' using errcode = '22023';
  end if;
  select r.* into rec from public.recipes r
   where r.id = (select w.recipe_id from public.recipe_versions w where w.id = p_version) for update;
  select * into v from public.recipe_versions where id = p_version;
  if v.id is null or v.hidden_at is not null then
    raise exception 'version introuvable ou déjà masquée' using errcode = 'P0002';
  end if;
  if rec.current_version_id = p_version then
    select w.id into avant from public.recipe_versions w
     where w.recipe_id = v.recipe_id and w.hidden_at is null
       and (w.created_at, w.id) < (v.created_at, v.id)
     order by w.created_at desc, w.id desc limit 1;
    if avant is null then
      raise exception 'aucune autre version à montrer' using errcode = '55000';
    end if;
  end if;
  update public.recipe_versions set hidden_at = now(), hidden_reason = p_motif where id = p_version;
  if avant is not null then perform public.appliquer_version(avant); end if;
  if v.author_id is not null and v.author_id <> auth.uid() then
    insert into public.account_measures (user_id, kind, reason, recipe_id, version_id, decided_by)
    values (v.author_id, 'hidden', p_motif, v.recipe_id, p_version, auth.uid())
    returning id into mesure;
  end if;
  perform public.journaliser('version_masquee', p_version::text, jsonb_build_object(
    'fiche', rec.slug, 'numero', public.numero_version(p_version), 'motif', p_motif));
  en_ligne := public.numero_version(coalesce(avant, rec.current_version_id));
  return next;
end
$$;

-- La version se lit de nouveau dans l'Historique. Pour la remettre en ligne : « Restaurer ».
create function public.demasquer_version(p_version uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  fiche text;
begin
  perform public.exiger_admin();
  update public.recipe_versions v set hidden_at = null, hidden_reason = null
    from public.recipes r
   where v.id = p_version and v.hidden_at is not null and r.id = v.recipe_id
  returning r.slug into fiche;
  if fiche is null then raise exception 'version introuvable' using errcode = 'P0002'; end if;
  update public.account_measures set lifted_at = now()
   where version_id = p_version and kind = 'hidden' and lifted_at is null;
  perform public.journaliser('version_remise', p_version::text, jsonb_build_object(
    'fiche', fiche, 'numero', public.numero_version(p_version)));
end
$$;

create function public.retirer_recette(p_recette uuid, p_motif text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  r record;
  auteur uuid;
  m uuid;
begin
  perform public.exiger_admin();
  if coalesce(p_motif, '') not in ('donnees', 'copie', 'sante', 'haine', 'publicite') then
    raise exception 'motif inconnu' using errcode = '22023';
  end if;
  update public.recipes set withdrawn_at = now(), withdrawn_reason = p_motif
   where id = p_recette and withdrawn_at is null
  returning id, slug, current_version_id into r;
  if r.id is null then raise exception 'recette introuvable' using errcode = 'P0002'; end if;
  delete from public.search_entries where kind = 'recette' and slug = r.slug;
  select v.author_id into auteur from public.recipe_versions v where v.id = r.current_version_id;
  if auteur is not null and auteur <> auth.uid() then
    insert into public.account_measures (user_id, kind, reason, recipe_id, decided_by)
    values (auteur, 'withdrawn', p_motif, p_recette, auth.uid()) returning id into m;
  end if;
  perform public.journaliser('recette_retiree', p_recette::text,
    jsonb_build_object('fiche', r.slug, 'motif', p_motif));
  return m;
end
$$;

create function public.remettre_recette(p_recette uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  fiche text;
begin
  perform public.exiger_admin();
  update public.recipes set withdrawn_at = null, withdrawn_reason = null
   where id = p_recette and withdrawn_at is not null
  returning slug into fiche;
  if fiche is null then raise exception 'recette introuvable' using errcode = 'P0002'; end if;
  perform public.recalculer_derives(p_recette);
  update public.account_measures set lifted_at = now()
   where recipe_id = p_recette and kind = 'withdrawn' and lifted_at is null;
  perform public.journaliser('recette_remise', p_recette::text, jsonb_build_object('fiche', fiche));
end
$$;

-- La décision est définitive. Accepter une contestation défait ce qui avait été décidé.
create function public.decider_recours(p_id uuid, p_maintenir boolean, p_reponse text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  m record;
  reponse text := nullif(btrim(coalesce(p_reponse, '')), '');
begin
  perform public.exiger_admin();
  select * into m from public.account_measures
   where id = p_id and appealed_at is not null and appeal_closed_at is null for update;
  if not found then raise exception 'contestation introuvable' using errcode = 'P0002'; end if;
  -- Décision motivée (DSA, art. 20).
  if p_maintenir and char_length(coalesce(reponse, '')) < 3 then
    raise exception 'une réponse motivée est obligatoire' using errcode = '22023';
  end if;
  update public.account_measures
     set appeal_closed_at = now(), appeal_reply = reponse, decided_by = auth.uid(),
         lifted_at = case when p_maintenir then lifted_at else coalesce(lifted_at, now()) end
   where id = p_id;
  if not p_maintenir and m.lifted_at is null then
    if m.kind = 'hidden' then
      perform public.demasquer_version(m.version_id);
    elsif m.kind = 'withdrawn' then
      perform public.remettre_recette(m.recipe_id);
    elsif m.kind = 'rename' then
      update public.profiles set pseudo = m.old_name where id = m.user_id;
    end if;
  end if;
  perform public.journaliser(
    case when p_maintenir then 'recours_refuse' else 'recours_accepte' end, m.user_id::text,
    jsonb_build_object('genre', m.kind));
  return p_id;
end
$$;

-- ---------- 7. Ce que lit l'administrateur ----------

create function public.gestion() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return (
    select jsonb_build_object(
      'contributions', s.contributions,
      'annonce', case when s.notice_until > now() then jsonb_build_object(
        'fr', s.notice_fr, 'en', s.notice_en, 'lien', s.notice_link, 'fin', s.notice_until) end,
      'suspendus', (select count(distinct m.user_id) from public.account_measures m
                     where public.est_suspendu(m.user_id)),
      'recettes', (select count(*) from public.recipes where withdrawn_at is not null),
      'versions', (select count(*) from public.recipe_versions where hidden_at is not null))
      from public.site_settings s);
end
$$;

-- Sans texte : les comptes suspendus, et ceux avertis depuis 90 jours. Avec un texte : une recherche.
create function public.comptes_moderes(p_texte text default null)
returns table (id uuid, pseudo text, cree_le timestamptz, suspendu boolean, fin timestamptz,
               averti_le timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
declare
  cherche text := lower(btrim(coalesce(p_texte, '')));
begin
  perform public.exiger_admin();
  return query
  select p.id, p.pseudo, p.created_at, s.id is not null, s.ends_at, a.le
    from public.profiles p
    left join lateral (
      select m.id, m.ends_at from public.account_measures m
       where m.user_id = p.id and m.kind = 'suspension' and m.lifted_at is null
         and (m.ends_at is null or m.ends_at > now())
       order by m.created_at desc limit 1) s on true
    left join lateral (
      select max(m.created_at) as le from public.account_measures m
       where m.user_id = p.id and m.kind = 'warning' and m.lifted_at is null
         and m.created_at > now() - interval '90 days') a on true
   where case when cherche = '' then s.id is not null or a.le is not null
              else position(cherche in lower(p.pseudo)) > 0
                or (public.normaliser(cherche) <> ''
                    and position(public.normaliser(cherche) in public.normaliser(p.pseudo)) > 0) end
   order by s.id is null, a.le desc nulls last, p.pseudo
   limit 50;
end
$$;

create function public.compte_modere(p_compte uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return (
    select jsonb_build_object(
      'id', p.id, 'pseudo', p.pseudo, 'role', p.role, 'langue', p.langue, 'cree_le', p.created_at,
      'modifications', (select count(*) from public.proposals x where x.author_id = p.id),
      'refusees', (select count(*) from public.proposals x where x.author_id = p.id and x.status = 'refused'),
      'refusees_depuis', (select min(x.decided_at) from public.proposals x
                           where x.author_id = p.id and x.status = 'refused'),
      'refusees_jusqu_au', (select max(x.decided_at) from public.proposals x
                             where x.author_id = p.id and x.status = 'refused'),
      'en_attente', (select count(*) from public.proposals x
                      where x.author_id = p.id and x.status in ('pending', 'asked')),
      'suspendu', public.est_suspendu(p.id),
      'mesures', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', m.id, 'genre', m.kind, 'motif', m.reason, 'message', m.message,
                 'le', m.created_at, 'lue', m.read_at is not null, 'fin', m.ends_at,
                 'levee_le', m.lifted_at,
                 'titre', coalesce(w.content ->> 'titre', c.content ->> 'titre', r.slug),
                 'numero', case when m.version_id is not null then public.numero_version(m.version_id) end)
                 order by m.created_at desc)
          from public.account_measures m
          left join public.recipes r on r.id = m.recipe_id
          left join public.recipe_versions w on w.id = m.version_id
          left join public.recipe_versions c on c.id = r.current_version_id
         where m.user_id = p.id), '[]'::jsonb))
      from public.profiles p where p.id = p_compte);
end
$$;

-- Tout ce qu'un compte a écrit et que d'autres peuvent lire, ou ont pu lire.
create function public.ecrits_du_compte(p_compte uuid)
returns table (genre text, id uuid, region text, slug text, titre text, numero integer, texte text,
               statut text, le timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select * from (
    select 'version', v.id, r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug),
           public.numero_version(v.id), v.reason,
           case when v.hidden_at is not null then 'masquee'
                when r.current_version_id = v.id then 'en_ligne' else 'ancienne' end,
           v.created_at
      from public.recipe_versions v join public.recipes r on r.id = v.recipe_id
     where v.author_id = p_compte
    union all
    select 'proposition', x.id, r.region_id, r.slug, coalesce(x.content ->> 'titre', r.slug),
           null, x.reason, x.status, x.created_at
      from public.proposals x join public.recipes r on r.id = x.recipe_id
     where x.author_id = p_compte and x.version_id is null
    union all
    select 'signalement', s.id, r.region_id, r.slug, coalesce(c.content ->> 'titre', r.slug, s.target),
           null, coalesce(s.correct, s.written, ''), s.status, s.created_at
      from public.reports s
      left join public.recipes r on r.id = s.recipe_id
      left join public.recipe_versions c on c.id = r.current_version_id
     where s.user_id = p_compte and s.kind = 'error'
    union all
    select 'demande', d.id, null, null, d.name, null, coalesce(d.country, ''), d.status, d.created_at
      from public.recipe_requests d where d.user_id = p_compte
  ) e order by 9 desc limit 200;
end
$$;

create function public.contenus_retires()
returns table (genre text, id uuid, region text, slug text, titre text, numero integer, motif text,
               le timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select 'recette', r.id, r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug), null::integer,
         r.withdrawn_reason, r.withdrawn_at
    from public.recipes r left join public.recipe_versions v on v.id = r.current_version_id
   where r.withdrawn_at is not null
  union all
  select 'version', v.id, r.region_id, r.slug, coalesce(c.content ->> 'titre', r.slug),
         public.numero_version(v.id), v.hidden_reason, v.hidden_at
    from public.recipe_versions v
    join public.recipes r on r.id = v.recipe_id
    left join public.recipe_versions c on c.id = r.current_version_id
   where v.hidden_at is not null
  order by 8 desc;
end
$$;

-- « Agir » : la version en ligne d'une recette (ou celle demandée) et son auteur.
create function public.cible_moderation(p_region text, p_slug text, p_version uuid default null)
returns table (recette uuid, titre text, retiree boolean, version uuid, numero integer, en_ligne boolean,
               masquable boolean, auteur uuid, pseudo text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select r.id, coalesce(c.content ->> 'titre', r.slug), r.withdrawn_at is not null, v.id,
         public.numero_version(v.id), v.id = r.current_version_id,
         v.hidden_at is null and (v.id <> r.current_version_id or exists (
           select 1 from public.recipe_versions w
            where w.recipe_id = r.id and w.hidden_at is null
              and (w.created_at, w.id) < (v.created_at, v.id))),
         pr.id, pr.pseudo
    from public.recipes r
    left join public.recipe_versions c on c.id = r.current_version_id
    join public.recipe_versions v on v.recipe_id = r.id and v.id = coalesce(p_version, r.current_version_id)
    left join public.profiles pr on pr.id = v.author_id
   where r.region_id = p_region and r.slug = p_slug;
end
$$;

create function public.recours_mesures()
returns table (id uuid, genre text, compte uuid, pseudo text, motif text, message text, ancien_nom text,
               titre text, numero integer, fin timestamptz, texte text, conteste_le timestamptz,
               decide_le timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select m.id, m.kind, m.user_id, coalesce(p.pseudo, 'ancien membre'), m.reason, m.message, m.old_name,
         coalesce(c.content ->> 'titre', r.slug),
         case when m.version_id is not null then public.numero_version(m.version_id) end,
         m.ends_at, m.appeal, m.appealed_at, m.created_at
    from public.account_measures m
    left join public.profiles p on p.id = m.user_id
    left join public.recipes r on r.id = m.recipe_id
    left join public.recipe_versions c on c.id = r.current_version_id
   where m.appealed_at is not null and m.appeal_closed_at is null
   order by m.appealed_at;
end
$$;

-- Qui a décidé quoi, et quand. `p_avant` : la suite, au-delà des 50 premières lignes.
create function public.journal_decisions(p_avant bigint default null)
returns table (id bigint, le timestamptz, acteur text, action text, cible text, details jsonb)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.exiger_admin();
  return query
  select a.id, a.created_at, q.pseudo, a.action, coalesce(a.details ->> 'fiche', c.pseudo),
         a.details - 'fiche'
    from public.audit_log a
    left join public.profiles q on q.id = a.actor_id
    left join public.profiles c on c.id::text = a.target
   where a.actor_id is not null
     and a.action <> 'rattachement' and a.action not like '%\_contestation'
     and (p_avant is null or a.id < p_avant)
   order by a.id desc limit 50;
end
$$;

-- L'adresse de la personne, pour lui écrire juste après la décision. À l'administrateur seulement.
create function public.avis_mesure(p_id uuid)
returns table (email text, langue text, pseudo text, genre text, motif text, message text, titre text,
               numero integer, fin timestamptz, levee boolean, maintenue boolean, reponse text)
language sql stable security definer set search_path = ''
as $$
  select u.email::text, p.langue, p.pseudo, m.kind, m.reason, m.message,
         coalesce(w.content ->> 'titre', c.content ->> 'titre', r.slug),
         case when m.version_id is not null then public.numero_version(m.version_id) end,
         m.ends_at, m.lifted_at is not null,
         m.appeal_closed_at is not null and m.lifted_at is null, m.appeal_reply
    from public.account_measures m
    join public.profiles p on p.id = m.user_id
    join auth.users u on u.id = m.user_id
    left join public.recipes r on r.id = m.recipe_id
    left join public.recipe_versions w on w.id = m.version_id
    left join public.recipe_versions c on c.id = r.current_version_id
   where m.id = p_id and public.mon_role() = 'admin' and m.decided_by = auth.uid()
     and m.updated_at > now() - interval '5 minutes' and coalesce(u.email, '') <> ''
$$;

-- ---------- 8. Lexique et durée de conservation ----------

-- Sur un mot du lexique, deux genres d'erreur de plus.
alter table public.reports drop constraint reports_error_type_check;
alter table public.reports add constraint reports_error_type_check check (error_type in (
  'quantite', 'temps', 'temperature', 'ingredient', 'allergene', 'etape', 'nom', 'source', 'autre',
  'definition', 'remplacement'));

-- Une décision finie depuis un an s'efface. Une suspension sans date de fin reste, tant qu'elle dure.
create function public.purger_mesures(p_maintenant timestamptz default now()) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  n integer;
begin
  delete from public.account_measures m
   where coalesce(m.lifted_at, m.ends_at, case when m.kind <> 'suspension' then m.created_at end)
         < p_maintenant - interval '1 year'
     and (m.appealed_at is null or m.appeal_closed_at is not null);
  get diagnostics n = row_count;
  return n;
end
$$;
select cron.schedule('purge-des-mesures', '37 2 * * *', 'select public.purger_mesures()');

-- ---------- 9. Qui peut appeler quoi ----------

revoke execute on function
  public.ignorer_recette_retiree(), public.est_suspendu(uuid), public.exiger_admin(),
  public.controler_ecriture(), public.tout_relire(), public.numero_version(uuid),
  public.compte_visable(uuid), public.purger_mesures(timestamptz),
  public.historique_fiche(text, text), public.etat_du_site(), public.recettes_retirees(),
  public.mes_mesures(), public.lire_mesure(uuid), public.regler_contributions(text),
  public.publier_annonce(text, text, text, timestamptz), public.avertir_compte(uuid, text),
  public.suspendre_compte(uuid, text, integer, boolean), public.lever_suspension(uuid),
  public.renommer_compte(uuid, text), public.masquer_version(uuid, text),
  public.demasquer_version(uuid), public.retirer_recette(uuid, text), public.remettre_recette(uuid),
  public.decider_recours(uuid, boolean, text), public.gestion(), public.comptes_moderes(text),
  public.compte_modere(uuid), public.ecrits_du_compte(uuid), public.contenus_retires(),
  public.cible_moderation(text, text, uuid), public.recours_mesures(),
  public.journal_decisions(bigint), public.avis_mesure(uuid)
  from public, anon, authenticated;

grant execute on function
  public.historique_fiche(text, text), public.etat_du_site(), public.recettes_retirees()
  to anon, authenticated;

-- Avec une session. Celles de l'administrateur vérifient son rôle dès leur première ligne.
grant execute on function
  public.mes_mesures(), public.lire_mesure(uuid), public.regler_contributions(text),
  public.publier_annonce(text, text, text, timestamptz), public.avertir_compte(uuid, text),
  public.suspendre_compte(uuid, text, integer, boolean), public.lever_suspension(uuid),
  public.renommer_compte(uuid, text), public.masquer_version(uuid, text),
  public.demasquer_version(uuid), public.retirer_recette(uuid, text), public.remettre_recette(uuid),
  public.decider_recours(uuid, boolean, text), public.gestion(), public.comptes_moderes(text),
  public.compte_modere(uuid), public.ecrits_du_compte(uuid), public.contenus_retires(),
  public.cible_moderation(text, text, uuid), public.recours_mesures(),
  public.journal_decisions(bigint), public.avis_mesure(uuid)
  to authenticated;
