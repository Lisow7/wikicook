-- Contribuer, relire, signaler, noter (jalon 5, SPEC F9 et F10, planche J5 validée le 16 déc.).
--
-- Principes :
-- - Toute écriture passe par une fonction de ce fichier (SECURITY DEFINER, search_path vide,
--   rôle vérifié en première ligne) : aucune table n'est écrite directement depuis l'API.
-- - Une modification est une « proposition ». Le serveur de base la classe lui-même (jamais
--   l'appareil) : sans partie sensible, elle devient tout de suite une version publiée ; sinon
--   elle attend un relecteur, et la fiche publique ne change pas (planche J5, question 1).
-- - Une version n'est jamais modifiée ni supprimée (insertion seulement, déjà vrai depuis J1).
-- - Un relecteur ne valide jamais sa propre proposition. Seule exception : l'admin, tant qu'il
--   est le seul relecteur, et c'est écrit dans le journal (question 2).

-- Empreinte des versions (sha256), déjà présente sur Supabase.
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------------------------
-- Rôles et profils
-- ---------------------------------------------------------------------------------------------

-- Date d'acceptation des règles de la communauté et de la licence CC BY-SA 4.0 (CA9.1).
alter table public.profiles add column regles_ok_le timestamptz;

-- Rôle de la personne connectée (« member » sans profil ou pour un compte anonyme).
create function public.mon_role() returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles p
     where p.id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false),
    'member')
$$;

create function public.est_relecteur() returns boolean
language sql stable set search_path = ''
as $$ select public.mon_role() in ('reviewer', 'admin') $$;

-- Une fiche peut être déclarée sensible (conserves, fermentations, crus, champignons sauvages,
-- haricots secs, riz gardé : CA9.2) : alors toute modification de ses ingrédients ou étapes
-- est relue. Posé par l'import (champ « sensible ») ou par un relecteur.
alter table public.recipes add column sensitive boolean not null default false;

-- Versions : qui l'a vérifiée, et de quelle proposition elle vient.
alter table public.recipe_versions
  add column verified boolean not null default false,
  add column proposal_id uuid;

-- Noms des régions (pour l'index de recherche recalculé en base après une publication).
alter table public.regions
  add column name_fr text,
  add column name_en text;

-- ---------------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------------

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete restrict,
  base_version_id uuid not null references public.recipe_versions (id),
  -- Un compte supprimé laisse ses propositions, signées « ancien membre ».
  author_id uuid references auth.users (id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 500 and reason !~ '[[:cntrl:]]'),
  content jsonb not null check (pg_column_size(content) <= 200000),
  sources jsonb not null check (jsonb_typeof(sources) = 'array'),
  -- pending : attend un relecteur ; asked : attend une réponse de l'auteur ;
  -- published : devenue une version ; refused ; withdrawn : retirée par l'auteur.
  status text not null default 'pending'
    check (status in ('pending', 'asked', 'published', 'refused', 'withdrawn')),
  -- Pourquoi elle est relue : securite, allergenes, cuisson, dosage, fiche_sensible,
  -- nouveau_compte, ingredient_inconnu.
  categories text[] not null default '{}',
  -- Alertes automatiques (CA9.3) : [{ "code": "allergene_retire", "detail": "lait" }, …].
  alerts jsonb not null default '[]'::jsonb check (jsonb_typeof(alerts) = 'array'),
  -- 1 sécurité, 2 cuisson et dosages, 3 nouvelles fiches et nouveaux comptes, 4 le reste.
  urgency smallint not null default 4 check (urgency between 1 and 4),
  -- Le relecteur peut valider sans cocher : les cases sont un pense-bête (planche D2).
  version_id uuid references public.recipe_versions (id),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_reason text check (decision_reason is null or char_length(decision_reason) between 3 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.recipe_versions
  add constraint recipe_versions_proposal_fk foreign key (proposal_id) references public.proposals (id);

create index proposals_recipe_idx on public.proposals (recipe_id);
create index proposals_author_idx on public.proposals (author_id);
create index proposals_file_idx on public.proposals (urgency, created_at) where status in ('pending', 'asked');
create index proposals_base_idx on public.proposals (base_version_id);
create index proposals_version_idx on public.proposals (version_id);
create index proposals_decided_by_idx on public.proposals (decided_by);

-- Décisions des relecteurs (SPEC § 7). Relecteur ≠ auteur : contrôlé par trigger ci-dessous.
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid references public.proposals (id),
  version_id uuid references public.recipe_versions (id),
  reviewer_id uuid references auth.users (id) on delete set null,
  decision text not null check (decision in ('validated', 'asked', 'refused', 'verified', 'restored')),
  reason text check (reason is null or char_length(reason) between 3 and 1000),
  self_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (proposal_id is not null or version_id is not null)
);

create index reviews_proposal_idx on public.reviews (proposal_id);
create index reviews_version_idx on public.reviews (version_id);
create index reviews_reviewer_idx on public.reviews (reviewer_id);

-- Signalements (F10). Le code #XXXX-XXXX est tiré de l'identifiant de la personne (CA10.1).
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  kind text not null check (kind in ('error', 'illegal')),
  recipe_id uuid references public.recipes (id) on delete set null,
  -- Où : « etape:2:1 », « ingredient:toor-dal », « temps », « sources », « photo », « page ».
  target text not null check (char_length(target) between 1 and 120),
  error_type text check (error_type in (
    'quantite', 'temps', 'temperature', 'ingredient', 'allergene', 'etape', 'nom', 'source', 'autre'
  )),
  illegal_type text check (illegal_type in ('copie', 'haine', 'donnees', 'arnaque', 'autre')),
  written text check (written is null or char_length(written) <= 1000),
  correct text check (correct is null or char_length(correct) <= 1000),
  how text[] not null default '{}' check (how <@ array['cuisine', 'source', 'connais']::text[]),
  explanation text check (explanation is null or char_length(explanation) <= 2000),
  -- Contenu illicite seulement (DSA, art. 16) : lisibles par l'admin seul.
  reporter_name text check (reporter_name is null or char_length(reporter_name) between 2 and 120),
  reporter_email text check (reporter_email is null or (char_length(reporter_email) <= 254 and reporter_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  good_faith boolean not null default false,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'received' check (status in ('received', 'in_progress', 'fixed', 'refused')),
  reply text check (reply is null or char_length(reply) <= 1000),
  -- Bandeau « allergène en vérification » sur la fiche (planche F4), retiré par un relecteur.
  warning boolean not null default false,
  discord_thread_id text check (discord_thread_id is null or discord_thread_id ~ '^[0-9]{5,25}$'),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind = 'error' or (reporter_name is not null and reporter_email is not null and good_faith and illegal_type is not null)),
  check (kind = 'illegal' or (error_type is not null and reporter_name is null and reporter_email is null))
);

create index reports_user_idx on public.reports (user_id);
create index reports_recipe_idx on public.reports (recipe_id);
create index reports_open_idx on public.reports (created_at) where status in ('received', 'in_progress');
create index reports_decided_by_idx on public.reports (decided_by);

-- Notes en étoiles (CA3.6) : une par personne et par fiche, modifiable.
create table public.ratings (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  reasons text[] not null default '{}' check (
    cardinality(reasons) <= 6
    and reasons <@ array['facile', 'dose', 'temps', 'epice', 'long', 'quantites']::text[]
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create index ratings_user_idx on public.ratings (user_id);

-- Journal des actions sensibles (SPEC § 7) : insertion seulement, lu par l'admin.
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (char_length(action) between 1 and 60),
  target text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index audit_log_actor_idx on public.audit_log (actor_id);

-- Compteurs des limites par personne (SPEC § 8.4, couche 3), sans service payant.
create table public.rate_counters (
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, action, window_start)
);

create trigger proposals_maj before update on public.proposals for each row execute function public.maj_updated_at();
create trigger reports_maj before update on public.reports for each row execute function public.maj_updated_at();
create trigger ratings_maj before update on public.ratings for each row execute function public.maj_updated_at();
create trigger rate_counters_maj before update on public.rate_counters for each row execute function public.maj_updated_at();

-- ---------------------------------------------------------------------------------------------
-- Règles d'accès (RLS) : lecture seulement, toutes les écritures passent par les fonctions.
-- ---------------------------------------------------------------------------------------------

alter table public.proposals enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;
alter table public.ratings enable row level security;
alter table public.audit_log enable row level security;
alter table public.rate_counters enable row level security;

-- Une proposition non relue peut contenir n'importe quoi : seuls l'auteur et les relecteurs la lisent.
create policy "l'auteur et les relecteurs lisent une proposition" on public.proposals
  for select to authenticated
  using (author_id = (select auth.uid()) or (select public.est_relecteur()));

create policy "décisions lisibles par les relecteurs" on public.reviews
  for select to authenticated using ((select public.est_relecteur()));

-- Chacun suit ses signalements ; les relecteurs voient les erreurs ; l'illicite (nom, e-mail) : l'admin.
create policy "chacun lit ses signalements" on public.reports
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (kind = 'error' and (select public.est_relecteur()))
    or (select public.mon_role()) = 'admin'
  );

create policy "chacun lit ses notes" on public.ratings
  for select to authenticated using (user_id = (select auth.uid()));

create policy "journal lu par l'admin" on public.audit_log
  for select to authenticated using ((select public.mon_role()) = 'admin');

-- rate_counters : aucune règle, donc aucune lecture ni écriture depuis l'API.

revoke all on public.proposals, public.reviews, public.reports, public.ratings,
  public.audit_log, public.rate_counters from anon, authenticated;
grant select on public.proposals, public.reviews, public.reports, public.ratings, public.audit_log
  to authenticated;
-- Le rôle et les dates de profil restent hors de portée de l'API (J4) ; regles_ok_le aussi.

-- ---------------------------------------------------------------------------------------------
-- Outils internes (non appelables depuis l'API)
-- ---------------------------------------------------------------------------------------------

create function public.journaliser(p_action text, p_cible text, p_details jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = ''
as $$
  insert into public.audit_log (actor_id, action, target, details)
  values (auth.uid(), p_action, p_cible, coalesce(p_details, '{}'::jsonb))
$$;

-- Consomme une unité de la limite `p_action` (fenêtre fixe). Lève 54001 si elle est dépassée.
create function public.consommer_limite(p_action text, p_max integer, p_fenetre interval)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  debut timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_fenetre))
                                    * extract(epoch from p_fenetre));
  n integer;
begin
  if auth.uid() is null then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  insert into public.rate_counters as c (user_id, action, window_start, hits)
  values (auth.uid(), p_action, debut, 1)
  on conflict (user_id, action, window_start) do update set hits = c.hits + 1
  returning hits into n;
  if n > p_max then
    raise exception 'limite atteinte' using errcode = '54001',
      detail = to_char(debut + p_fenetre, 'YYYY-MM-DD"T"HH24:MI:SSOF');
  end if;
  -- Ménage : les fenêtres de plus de 2 jours ne servent plus.
  delete from public.rate_counters where user_id = auth.uid() and window_start < now() - interval '2 days';
end
$$;

-- Code de suivi lisible tiré d'un identifiant : #XXXX-XXXX (CA10.1). Pas un secret : un repère.
create function public.code_suivi(p_id uuid) returns text
language sql immutable set search_path = ''
as $$
  select '#' || upper(substr(replace(p_id::text, '-', ''), 1, 4)) || '-'
             || upper(substr(replace(p_id::text, '-', ''), 5, 4))
$$;

-- Vérifie la forme d'une fiche avant toute écriture. Le serveur l'a déjà validée (Zod, strict) ;
-- ceci est la défense en profondeur si quelqu'un appelle l'API directement. Le site, lui,
-- revalide chaque version à la lecture et ignore une version mal formée.
create function public.verifier_contenu(p jsonb) returns void
language plpgsql immutable set search_path = ''
as $$
declare
  g jsonb; i jsonb; t jsonb; e jsonb;
  nb integer := 0;
  texte text;
begin
  if jsonb_typeof(p) <> 'object' then raise exception 'fiche : objet attendu' using errcode = '22023'; end if;
  foreach texte in array array['titre', 'accroche'] loop
    if jsonb_typeof(p -> texte) <> 'string' or char_length(p ->> texte) not between 1 and 300 then
      raise exception 'fiche : « % » manquant ou trop long', texte using errcode = '22023';
    end if;
  end loop;
  foreach texte in array array['portions', 'preparation_min', 'cuisson_min', 'prix'] loop
    if jsonb_typeof(p -> texte) <> 'number' then
      raise exception 'fiche : « % » doit être un nombre', texte using errcode = '22023';
    end if;
  end loop;
  if (p ->> 'portions')::numeric not between 1 and 50
     or (p ->> 'preparation_min')::numeric not between 0 and 1440
     or (p ->> 'cuisson_min')::numeric not between 0 and 1440
     or (p ->> 'prix')::numeric not in (1, 2, 3)
     or coalesce(p ->> 'niveau', '') not in ('facile', 'moyen', 'difficile') then
    raise exception 'fiche : en-tête hors limites' using errcode = '22023';
  end if;
  if jsonb_typeof(p -> 'ingredients') <> 'array' or jsonb_array_length(p -> 'ingredients') not between 1 and 20 then
    raise exception 'fiche : ingrédients attendus' using errcode = '22023';
  end if;
  for g in select * from jsonb_array_elements(p -> 'ingredients') loop
    if jsonb_typeof(g -> 'liste') <> 'array' or jsonb_array_length(g -> 'liste') not between 1 and 60 then
      raise exception 'fiche : groupe d''ingrédients vide' using errcode = '22023';
    end if;
    for i in select * from jsonb_array_elements(g -> 'liste') loop
      nb := nb + 1;
      if coalesce(i ->> 'id', '') !~ '^[a-z0-9-]{1,60}$'
         or (i ? 'lexique' and coalesce(i ->> 'lexique', '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$')
         or jsonb_typeof(i -> 'nom') <> 'string' or char_length(i ->> 'nom') not between 1 and 120
         or jsonb_typeof(i -> 'quantite') <> 'number' or (i ->> 'quantite')::numeric <= 0
         or coalesce(i ->> 'unite', '') not in ('g', 'kg', 'ml', 'cl', 'l', 'c_cafe', 'c_soupe', 'piece', 'pincee') then
        raise exception 'fiche : ingrédient mal formé' using errcode = '22023';
      end if;
    end loop;
  end loop;
  if nb > 150 then raise exception 'fiche : trop d''ingrédients' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'temps') <> 'array' or jsonb_array_length(p -> 'temps') not between 1 and 20 then
    raise exception 'fiche : étapes attendues' using errcode = '22023';
  end if;
  for t in select * from jsonb_array_elements(p -> 'temps') loop
    if jsonb_typeof(t -> 'etapes') <> 'array' or jsonb_array_length(t -> 'etapes') not between 1 and 40 then
      raise exception 'fiche : temps sans étape' using errcode = '22023';
    end if;
    for e in select * from jsonb_array_elements(t -> 'etapes') loop
      if jsonb_typeof(e -> 'texte') <> 'string' or char_length(e ->> 'texte') not between 1 and 1000 then
        raise exception 'fiche : étape mal formée' using errcode = '22023';
      end if;
      -- Liens : seulement vers le site (CA9.1b). Les adresses extérieures vont dans les sources.
      if (e ->> 'texte') ~* '(https?:|www\.|\]\()' then
        raise exception 'fiche : pas de lien dans une étape' using errcode = '22023';
      end if;
    end loop;
  end loop;
end
$$;

-- Ingrédients d'une fiche, avec leur entrée du lexique et ce qu'elle dit des allergènes.
create function public.ingredients_de(p jsonb)
returns table (id text, entree text, quantite numeric, unite text, connu boolean,
               contient text[], peut_contenir text[], categorie text)
language sql stable set search_path = ''
as $$
  select i ->> 'id', coalesce(i ->> 'lexique', i ->> 'id'),
         (i ->> 'quantite')::numeric, i ->> 'unite',
         g.slug is not null and g.category in ('ingredients', 'fruits-et-legumes', 'herbes-et-epices'),
         coalesce(g.allergens_contains, '{}'), coalesce(g.allergens_may_contain, '{}'), g.category
  from jsonb_array_elements(coalesce(p -> 'ingredients', '[]'::jsonb)) as grp,
       jsonb_array_elements(grp -> 'liste') as i
  left join public.glossary_entries g on g.slug = coalesce(i ->> 'lexique', i ->> 'id')
$$;

-- Ingrédients dont la dose compte pour la sécurité ou le goût : sel, piments, alcools (CA9.2).
create function public.dose_sensible(p_entree text) returns boolean
language sql immutable set search_path = ''
as $$
  select p_entree ~ '^(sel|fleur-de-sel|sauce-soja|nuoc-mam|piment|chili|harissa|vin|biere|rhum|cognac|whisky|vodka|saint|alcool|liqueur|sake|mirin)'
$$;

create function public.durees_de(p jsonb) returns integer[]
language sql immutable set search_path = ''
as $$
  select coalesce(array_agg(coalesce((e ->> 'duree_min')::integer, 0) order by ti, ei), '{}')
  from jsonb_array_elements(coalesce(p -> 'temps', '[]'::jsonb)) with ordinality as t(v, ti),
       jsonb_array_elements(t.v -> 'etapes') with ordinality as x(e, ei)
$$;

create function public.temperatures_de(p jsonb) returns integer[]
language sql immutable set search_path = ''
as $$
  select coalesce(array_agg(m[1]::integer), '{}')
  from jsonb_array_elements(coalesce(p -> 'temps', '[]'::jsonb)) as t(v),
       jsonb_array_elements(t.v -> 'etapes') as x(e),
       regexp_matches(x.e ->> 'texte', '([0-9]{2,3})\s*°\s*C', 'g') as m
$$;

/**
 * Classe une modification (CA9.2 et CA9.3) en comparant l'ancienne et la nouvelle fiche.
 * Renvoie les catégories (vide = petite correction, publiée tout de suite), les alertes et
 * l'urgence de la file (1 sécurité, 2 cuisson et dosages, 3 nouveaux comptes, 4 le reste).
 */
create function public.classer_modification(p_avant jsonb, p_apres jsonb, p_fiche_sensible boolean)
returns table (categories text[], alerts jsonb, urgency smallint)
language plpgsql stable set search_path = ''
as $$
declare
  cats text[] := '{}';
  al jsonb := '[]'::jsonb;
  a_contient text[]; n_contient text[]; a_peut text[]; n_peut text[];
  retires text[]; inconnus text[];
  a_dur integer; n_dur integer; a_tmax integer; n_tmax integer;
  touche_recette boolean;
begin
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into a_contient
    from public.ingredients_de(p_avant) i, unnest(i.contient) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into n_contient
    from public.ingredients_de(p_apres) i, unnest(i.contient) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into a_peut
    from public.ingredients_de(p_avant) i, unnest(i.peut_contenir) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into n_peut
    from public.ingredients_de(p_apres) i, unnest(i.peut_contenir) x;

  -- Allergène retiré : alerte en tête de file.
  select coalesce(array_agg(x), '{}') into retires from unnest(a_contient) x where not x = any (n_contient);
  if cardinality(retires) > 0 then
    cats := array_append(cats, 'securite');
    al := al || jsonb_build_object('code', 'allergene_retire', 'detail', array_to_string(retires, ', '));
  end if;
  if a_contient is distinct from n_contient or a_peut is distinct from n_peut then
    cats := array_append(cats, 'allergenes');
  end if;

  -- Ingrédient sans entrée du lexique : ses allergènes sont inconnus.
  select coalesce(array_agg(distinct i.entree), '{}') into inconnus
    from public.ingredients_de(p_apres) i where not i.connu;
  if cardinality(inconnus) > 0 then
    cats := array_append(cats, 'ingredient_inconnu');
    al := al || jsonb_build_object('code', 'ingredient_non_relie', 'detail', array_to_string(inconnus, ', '));
  end if;

  -- Cuisson : temps ou températures changés ; baisse de plus de 25 % = alerte.
  if public.durees_de(p_avant) is distinct from public.durees_de(p_apres)
     or (p_avant -> 'cuisson_min') is distinct from (p_apres -> 'cuisson_min')
     or public.temperatures_de(p_avant) is distinct from public.temperatures_de(p_apres) then
    cats := array_append(cats, 'cuisson');
  end if;
  select coalesce(sum(x), 0) into a_dur from unnest(public.durees_de(p_avant)) x;
  select coalesce(sum(x), 0) into n_dur from unnest(public.durees_de(p_apres)) x;
  if a_dur > 0 and n_dur < a_dur * 0.75 then
    al := al || jsonb_build_object('code', 'cuisson_baisse', 'detail', a_dur || ' → ' || n_dur || ' min');
  elsif coalesce((p_avant ->> 'cuisson_min')::numeric, 0) > 0
        and coalesce((p_apres ->> 'cuisson_min')::numeric, 0) < (p_avant ->> 'cuisson_min')::numeric * 0.75 then
    al := al || jsonb_build_object('code', 'cuisson_baisse',
      'detail', (p_avant ->> 'cuisson_min') || ' → ' || (p_apres ->> 'cuisson_min') || ' min');
  end if;
  select max(x) into a_tmax from unnest(public.temperatures_de(p_avant)) x;
  select max(x) into n_tmax from unnest(public.temperatures_de(p_apres)) x;
  if a_tmax is not null and n_tmax is not null and n_tmax < a_tmax * 0.75 then
    al := al || jsonb_build_object('code', 'temperature_baisse', 'detail', a_tmax || ' → ' || n_tmax || ' °C');
  end if;

  -- Doses de sel, d'alcool, de piment.
  if exists (
    select 1 from (
      select entree, quantite, unite from public.ingredients_de(p_avant) where public.dose_sensible(entree)
      except all
      select entree, quantite, unite from public.ingredients_de(p_apres) where public.dose_sensible(entree)
    ) d
  ) or exists (
    select 1 from (
      select entree, quantite, unite from public.ingredients_de(p_apres) where public.dose_sensible(entree)
      except all
      select entree, quantite, unite from public.ingredients_de(p_avant) where public.dose_sensible(entree)
    ) d
  ) then
    cats := array_append(cats, 'dosage');
  end if;

  -- Fiche sensible : tout changement d'ingrédient ou d'étape est relu.
  touche_recette := (p_avant -> 'ingredients') is distinct from (p_apres -> 'ingredients')
                 or (p_avant -> 'temps') is distinct from (p_apres -> 'temps');
  if p_fiche_sensible and touche_recette then
    cats := array_append(cats, 'fiche_sensible');
  end if;

  categories := cats;
  alerts := al;
  urgency := case
    when cats && array['securite', 'allergenes', 'ingredient_inconnu'] or jsonb_array_length(al) > 0 then 1
    when cats && array['cuisson', 'dosage', 'fiche_sensible'] then 2
    when cardinality(cats) > 0 then 3
    else 4 end;
  return next;
end
$$;

-- Statut calculé d'une fiche : à relire s'il y a une proposition ouverte, vérifiée si la version
-- courante l'est, sinon brouillon.
create function public.recalculer_statut(p_recette uuid) returns void
language sql security definer set search_path = ''
as $$
  update public.recipes r set status = case
    when exists (select 1 from public.proposals p where p.recipe_id = r.id and p.status in ('pending', 'asked'))
      then 'to_review'
    when (select v.verified from public.recipe_versions v where v.id = r.current_version_id) then 'verified'
    else 'draft' end
  where r.id = p_recette
$$;

-- Ingrédients dérivés et fiche dans l'index de recherche, recalculés depuis la version courante.
-- Même résultat que l'import TypeScript (indexRecherche.ts) : vérifié en CI après chaque import.
create function public.recalculer_derives(p_recette uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  r record;
  c jsonb;
  libs text[] := '{}';
  noms text[] := '{}';
  l text;
  n text;
  extra text[];
begin
  select rc.id, rc.slug, rc.region_id, rc.status, v.content, rg.name_fr, rg.name_en
    into r
    from public.recipes rc
    join public.recipe_versions v on v.id = rc.current_version_id
    left join public.regions rg on rg.id = rc.region_id
   where rc.id = p_recette;
  if not found then return; end if;
  c := r.content;

  delete from public.recipe_ingredients where recipe_id = r.id;
  insert into public.recipe_ingredients (recipe_id, glossary_slug, optional, to_taste)
  select r.id, x.entree, bool_and(x.facultatif), bool_and(x.a_gouter)
  from (
    select coalesce(i ->> 'lexique', i ->> 'id') as entree,
           coalesce((i ->> 'facultatif')::boolean, false) as facultatif,
           coalesce(i ->> 'regle', 'cuisine') = 'a_gouter' as a_gouter
    from jsonb_array_elements(c -> 'ingredients') g, jsonb_array_elements(g -> 'liste') i
  ) x
  where exists (select 1 from public.glossary_entries ge where ge.slug = x.entree)
  group by x.entree;

  foreach l in array array[c ->> 'titre', c -> 'nom_origine' ->> 'transcription'] loop
    n := public.normaliser(l);
    if n <> '' and not n = any (noms) then
      libs := libs || l;
      noms := noms || n;
    end if;
  end loop;
  extra := array(select jsonb_array_elements_text(coalesce(c -> 'origine', '[]')))
        || array(select jsonb_array_elements_text(coalesce(c -> 'mots_cles', '[]')))
        || case when r.name_fr is not null then array[r.name_fr, r.name_en] else '{}'::text[] end
        || array(
             select coalesce(ge.name, i ->> 'nom')
             from jsonb_array_elements(c -> 'ingredients') with ordinality g(v, gi),
                  jsonb_array_elements(g.v -> 'liste') with ordinality li(i, ii)
             left join public.glossary_entries ge on ge.slug = coalesce(li.i ->> 'lexique', li.i ->> 'id')
             order by g.gi, li.ii);

  delete from public.search_entries where kind = 'recette' and slug = r.slug;
  insert into public.search_entries (kind, slug, title, subtitle, labels, names, terms, region_id, data)
  values ('recette', r.slug, c ->> 'titre', c ->> 'accroche', libs, noms,
    array_to_string(noms || array(select public.normaliser(x) from unnest(extra) x where public.normaliser(x) <> ''), ' '),
    r.region_id,
    jsonb_build_object(
      'origine', (select string_agg(x, ' · ') from jsonb_array_elements_text(c -> 'origine') x),
      'minutes', (c ->> 'preparation_min')::integer + (c ->> 'cuisson_min')::integer,
      'statut', case r.status when 'verified' then 'verifiee' when 'to_review' then 'a_relire' else 'brouillon' end,
      'niveau', c ->> 'niveau',
      'prix', (c ->> 'prix')::integer));
end
$$;

-- Applique une version comme version courante et met à jour l'en-tête de la fiche.
create function public.appliquer_version(p_version uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
begin
  select * into v from public.recipe_versions where id = p_version;
  update public.recipes set
    current_version_id = v.id,
    servings = (v.content ->> 'portions')::smallint,
    prep_min = (v.content ->> 'preparation_min')::smallint,
    cook_min = (v.content ->> 'cuisson_min')::smallint,
    level = case v.content ->> 'niveau' when 'facile' then 'easy' when 'moyen' then 'medium' else 'hard' end,
    price = (v.content ->> 'prix')::smallint
  where id = v.recipe_id;
  perform public.recalculer_statut(v.recipe_id);
  perform public.recalculer_derives(v.recipe_id);
end
$$;

-- Une fiche reste pilotée par son fichier du dépôt (content/seed) tant que sa version courante
-- vient de l'import : ni auteur, ni proposition. Après une modification dans le site, la base fait foi.
create function public.fiche_importee(p_recette uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select v.author_id is null and v.proposal_id is null and not v.verified
    from public.recipes r join public.recipe_versions v on v.id = r.current_version_id
    where r.id = p_recette), true)
$$;

create function public.empreinte(p jsonb) returns text
language sql immutable set search_path = ''
as $$ select encode(extensions.digest(p::text, 'sha256'), 'hex') $$;

-- ---------------------------------------------------------------------------------------------
-- Fonctions appelables depuis l'API
-- ---------------------------------------------------------------------------------------------

-- Accepter les règles de la communauté et la licence (une fois, datée).
create function public.accepter_regles() returns timestamptz
language plpgsql security definer set search_path = ''
as $$
declare
  quand timestamptz;
begin
  if not public.est_membre() or not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'compte requis' using errcode = '42501';
  end if;
  update public.profiles set regles_ok_le = coalesce(regles_ok_le, now())
   where id = auth.uid() returning regles_ok_le into quand;
  return quand;
end
$$;

/**
 * Proposer une modification d'une fiche (CA9.1, CA9.2). `p_base` est la version de départ
 * (pour détecter qu'un autre a publié entre-temps : erreur 40001, à résoudre sur l'appareil).
 * Renvoie l'état : « published » (petite correction) ou « pending » (attend un relecteur).
 */
create function public.proposer_modification(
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
  perform public.consommer_limite('modifier', case when prof.created_at > now() - interval '7 days' then 10 else 60 end, interval '1 hour');

  select * into rec from public.recipes where id = p_recette for update;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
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
  if avant = p_contenu and avant -> 'sources' = p_sources then
    raise exception 'rien n''a changé' using errcode = '22023';
  end if;

  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if prof.created_at > now() - interval '7 days' then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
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

-- L'auteur retire sa proposition (ou répond à une demande en la retirant pour en refaire une).
create function public.retirer_proposition(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  rid uuid;
begin
  update public.proposals set status = 'withdrawn'
   where id = p_id and author_id = auth.uid() and status in ('pending', 'asked')
  returning recipe_id into rid;
  if rid is null then raise exception 'proposition introuvable' using errcode = 'P0002'; end if;
  perform public.recalculer_statut(rid);
end
$$;

-- Relecteur ≠ auteur (CA9.5), règle en base. L'admin seul relecteur peut se relire, tracé.
create function public.controler_relecture() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  auteur uuid;
  autres integer;
begin
  if new.proposal_id is not null then
    select author_id into auteur from public.proposals where id = new.proposal_id;
  else
    select author_id into auteur from public.recipe_versions where id = new.version_id;
  end if;
  if auteur is not null and auteur = new.reviewer_id then
    select count(*) into autres from public.profiles
     where role in ('reviewer', 'admin') and id <> new.reviewer_id;
    if (select role from public.profiles where id = new.reviewer_id) = 'admin' and autres = 0 then
      new.self_review := true;
    else
      raise exception 'on ne relit pas sa propre modification' using errcode = '42501';
    end if;
  end if;
  return new;
end
$$;

create trigger reviews_relecteur_pas_auteur before insert on public.reviews
  for each row execute function public.controler_relecture();

/**
 * Décision d'un relecteur sur une proposition (CA9.4) : validated, asked ou refused.
 * Refuser ou demander exige un motif, envoyé à l'auteur. Une proposition partie d'une version
 * ancienne se valide seulement si personne n'a publié entre-temps (sinon : 40001).
 */
create function public.decider_proposition(p_id uuid, p_decision text, p_motif text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  p record;
  rec record;
  ver uuid;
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
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p.recipe_id, p.author_id, p.reason, p.content, p.sources,
            public.empreinte(p.content || jsonb_build_object('sources', p.sources, 'proposition', p_id)), true, p_id)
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

-- Marquer la version courante comme vérifiée (relecture d'une fiche entière, sans changement).
create function public.verifier_fiche(p_recette uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  rec record;
  ver uuid;
  v record;
begin
  if not public.est_relecteur() then raise exception 'réservé aux relecteurs' using errcode = '42501'; end if;
  select * into rec from public.recipes where id = p_recette for update;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  select * into v from public.recipe_versions where id = rec.current_version_id;
  if v.verified then return; end if;
  insert into public.reviews (version_id, reviewer_id, decision) values (v.id, auth.uid(), 'verified');
  -- Une version ne se modifie pas : la vérification crée une copie vérifiée.
  insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified)
  values (v.recipe_id, auth.uid(), 'Fiche relue : sources croisées, allergènes vérifiés', v.content, v.sources,
          public.empreinte(v.content || jsonb_build_object('sources', v.sources, 'verifiee', now())), true)
  returning id into ver;
  perform public.appliquer_version(ver);
  perform public.journaliser('fiche_verifiee', rec.slug, '{}'::jsonb);
end
$$;

-- Restaurer une ancienne version (CA9.6) : réservé aux relecteurs, crée une nouvelle version.
create function public.restaurer_version(p_version uuid, p_motif text) returns uuid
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
  if not found then raise exception 'version inconnue' using errcode = 'P0002'; end if;
  perform 1 from public.recipes where id = v.recipe_id for update;
  insert into public.reviews (version_id, reviewer_id, decision, reason)
  values (p_version, auth.uid(), 'restored', btrim(p_motif));
  insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified)
  values (v.recipe_id, auth.uid(), btrim(p_motif), v.content, v.sources,
          public.empreinte(v.content || jsonb_build_object('sources', v.sources, 'restauree', now())), v.verified)
  returning id into ver;
  perform public.appliquer_version(ver);
  perform public.journaliser('version_restauree', p_version::text, jsonb_build_object('nouvelle', ver));
  return ver;
end
$$;

-- Nommer un relecteur ou retirer le rôle (admin seulement, tracé).
create function public.definir_role(p_utilisateur uuid, p_role text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if public.mon_role() <> 'admin' then raise exception 'réservé à l''admin' using errcode = '42501'; end if;
  if p_role not in ('member', 'reviewer', 'admin') then raise exception 'rôle inconnu' using errcode = '22023'; end if;
  if p_utilisateur = auth.uid() then raise exception 'on ne change pas son propre rôle' using errcode = '42501'; end if;
  update public.profiles set role = p_role where id = p_utilisateur;
  if not found then raise exception 'profil introuvable' using errcode = 'P0002'; end if;
  perform public.journaliser('role', p_utilisateur::text, jsonb_build_object('role', p_role));
end
$$;

/**
 * Signaler (F10). Ouvert aux comptes anonymes (créés par le serveur après Turnstile) et aux membres.
 * 5 signalements par heure et par personne. Renvoie le numéro et le code de suivi.
 * Un signalement « allergène » affiche tout de suite le bandeau d'avertissement (planche F4).
 */
create function public.signaler(
  p_genre text, p_recette uuid, p_cible text, p_type text,
  p_ecrit text default null, p_juste text default null, p_comment text[] default '{}',
  p_explication text default null, p_nom text default null, p_email text default null,
  p_bonne_foi boolean default false
) returns table (id uuid, number bigint, code text)
language plpgsql security definer set search_path = ''
as $$
declare
  r record;
begin
  if auth.uid() is null then raise exception 'session requise' using errcode = '42501'; end if;
  perform public.consommer_limite('signaler', 5, interval '1 hour');
  insert into public.reports as rp (kind, recipe_id, target, error_type, illegal_type, written, correct, how,
                              explanation, reporter_name, reporter_email, good_faith, user_id, warning)
  values (p_genre, p_recette, p_cible,
          case when p_genre = 'error' then p_type end,
          case when p_genre = 'illegal' then p_type end,
          nullif(btrim(coalesce(p_ecrit, '')), ''), nullif(btrim(coalesce(p_juste, '')), ''),
          coalesce(p_comment, '{}'), nullif(btrim(coalesce(p_explication, '')), ''),
          nullif(btrim(coalesce(p_nom, '')), ''), nullif(lower(btrim(coalesce(p_email, ''))), ''),
          coalesce(p_bonne_foi, false), auth.uid(),
          p_genre = 'error' and p_type = 'allergene' and p_recette is not null)
  returning rp.id, rp.number into r;
  id := r.id;
  number := r.number;
  code := public.code_suivi(auth.uid());
  return next;
end
$$;

-- Le serveur note le fil Discord créé pour un signalement de la personne (une seule fois).
create function public.lier_fil_discord(p_signalement uuid, p_fil text) returns void
language sql security definer set search_path = ''
as $$
  update public.reports set discord_thread_id = p_fil
   where id = p_signalement and user_id = auth.uid() and discord_thread_id is null
$$;

-- Un relecteur change le statut d'un signalement, avec une réponse ; peut retirer le bandeau.
create function public.traiter_signalement(
  p_id uuid, p_statut text, p_reponse text default null, p_bandeau boolean default null
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  r record;
begin
  if not public.est_relecteur() then raise exception 'réservé aux relecteurs' using errcode = '42501'; end if;
  select * into r from public.reports where id = p_id for update;
  if not found or (r.kind = 'illegal' and public.mon_role() <> 'admin') then
    raise exception 'signalement introuvable' using errcode = 'P0002';
  end if;
  if p_statut not in ('received', 'in_progress', 'fixed', 'refused') then
    raise exception 'statut inconnu' using errcode = '22023';
  end if;
  -- Décision motivée (DSA, art. 17) : un refus ou une décision sur l'illicite dit pourquoi.
  if (p_statut = 'refused' or (r.kind = 'illegal' and p_statut = 'fixed'))
     and char_length(btrim(coalesce(p_reponse, ''))) < 3 then
    raise exception 'une réponse motivée est obligatoire' using errcode = '22023';
  end if;
  update public.reports set status = p_statut,
         reply = coalesce(nullif(btrim(coalesce(p_reponse, '')), ''), reply),
         warning = case when p_statut in ('fixed', 'refused') then false else coalesce(p_bandeau, warning) end,
         decided_by = auth.uid(),
         decided_at = case when p_statut in ('fixed', 'refused') then now() else decided_at end
   where id = p_id;
  perform public.journaliser('signalement_' || p_statut, p_id::text, jsonb_build_object('genre', r.kind));
  return r.discord_thread_id;
end
$$;

-- Noter une fiche (CA3.6) : une note par personne, modifiable ; 20 par jour au plus.
create function public.noter(p_recette uuid, p_etoiles smallint, p_motifs text[] default '{}')
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'session requise' using errcode = '42501'; end if;
  perform public.consommer_limite('noter', 20, interval '1 day');
  insert into public.ratings (recipe_id, user_id, stars, reasons)
  values (p_recette, auth.uid(), p_etoiles, coalesce(p_motifs, '{}'))
  on conflict (recipe_id, user_id) do update set stars = excluded.stars, reasons = excluded.reasons;
end
$$;

-- Ce que la fiche publique affiche : moyenne (dès 3 avis, question 5) et bandeau d'allergène.
create function public.avis_fiches()
returns table (recipe_id uuid, moyenne numeric, avis integer, bandeau_allergene boolean)
language sql stable security definer set search_path = ''
as $$
  select r.id,
         case when count(n.*) >= 3 then round(avg(n.stars), 1) end,
         count(n.*)::integer,
         exists (select 1 from public.reports s where s.recipe_id = r.id and s.warning)
  from public.recipes r
  left join public.ratings n on n.recipe_id = r.id
  group by r.id
$$;

-- Droits d'exécution : rien pour le public, sauf ce qui est explicitement accordé.
revoke execute on function
  public.mon_role(), public.est_relecteur(), public.journaliser(text, text, jsonb),
  public.consommer_limite(text, integer, interval), public.code_suivi(uuid),
  public.verifier_contenu(jsonb), public.ingredients_de(jsonb), public.dose_sensible(text),
  public.durees_de(jsonb), public.temperatures_de(jsonb),
  public.classer_modification(jsonb, jsonb, boolean), public.recalculer_statut(uuid),
  public.recalculer_derives(uuid), public.appliquer_version(uuid), public.empreinte(jsonb),
  public.fiche_importee(uuid),
  public.accepter_regles(), public.proposer_modification(uuid, uuid, jsonb, jsonb, text),
  public.retirer_proposition(uuid), public.controler_relecture(),
  public.decider_proposition(uuid, text, text), public.verifier_fiche(uuid),
  public.restaurer_version(uuid, text), public.definir_role(uuid, text),
  public.signaler(text, uuid, text, text, text, text, text[], text, text, text, boolean),
  public.lier_fil_discord(uuid, text), public.traiter_signalement(uuid, text, text, boolean),
  public.noter(uuid, smallint, text[]), public.avis_fiches()
from public, anon, authenticated;

-- Utilisées par les règles RLS : exécutables par les comptes connectés.
grant execute on function public.mon_role(), public.est_relecteur() to authenticated;
-- Appels possibles depuis l'API, chacune vérifie le rôle en première ligne.
grant execute on function
  public.accepter_regles(), public.proposer_modification(uuid, uuid, jsonb, jsonb, text),
  public.retirer_proposition(uuid), public.decider_proposition(uuid, text, text),
  public.verifier_fiche(uuid), public.restaurer_version(uuid, text), public.definir_role(uuid, text),
  public.signaler(text, uuid, text, text, text, text, text[], text, text, text, boolean),
  public.lier_fil_discord(uuid, text), public.traiter_signalement(uuid, text, text, boolean),
  public.noter(uuid, smallint, text[])
to authenticated;
-- Lecture publique des moyennes (aucune note individuelle n'est exposée).
grant execute on function public.avis_fiches() to anon, authenticated;
