-- Lexique, remplacements et recherche (SPEC F4, F5, F6 et § 7).
-- Jusqu'à l'éditeur du site (jalon 5), ces tables sont remplies par l'import des fichiers de
-- `content/` (CI, rôle propriétaire) : lecture publique, aucune écriture pour les visiteurs.
-- `recipe_ingredients` et `search_entries` sont dérivées des fiches et du lexique à chaque import.

-- Une entrée du lexique : ingrédient, épice, ustensile, geste, technique ou plat (CA5.3).
create table public.glossary_entries (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null check (category in (
    'ingredients', 'fruits-et-legumes', 'herbes-et-epices', 'materiel',
    'vocabulaire-et-gestes', 'techniques', 'plats'
  )),
  status text not null default 'draft' check (status in ('draft', 'to_review', 'verified')),
  name text not null check (length(name) between 1 and 200),
  wikidata_qid text check (wikidata_qid ~ '^Q[1-9][0-9]*$'),
  -- Placard de base : jamais compté comme manquant dans « avec ce que j'ai ».
  pantry boolean not null default false,
  vegetarian boolean,
  vegan boolean,
  -- Les 14 allergènes UE : « contient » et « peut contenir » (CA2.4).
  allergens_contains text[] not null default '{}',
  allergens_may_contain text[] not null default '{}',
  content jsonb not null,
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un remplacement (CA6.1) : ce qu'on met à la place, la dose, l'effet.
create table public.substitutions (
  id uuid primary key default gen_random_uuid(),
  from_slug text not null references public.glossary_entries (slug) on delete cascade,
  position smallint not null check (position >= 0),
  -- Entrées qu'il faut toutes avoir pour ce remplacement (vide si le remplaçant n'est pas au lexique).
  to_slugs text[] not null default '{}',
  -- « Ne rien mettre » : l'ingrédient peut s'omettre.
  omit boolean not null default false check (not omit or cardinality(to_slugs) = 0),
  label text not null check (length(label) between 1 and 300),
  amount_from text,
  amount_to text,
  effect text not null check (length(effect) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (from_slug, position)
);

-- Ingrédients distincts de la version courante de chaque fiche (dérivée, jamais saisie).
create table public.recipe_ingredients (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  glossary_slug text not null references public.glossary_entries (slug),
  optional boolean not null default false,
  to_taste boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (recipe_id, glossary_slug)
);

-- Ce que cherche la barre unique (CA4.1) : fiches, ingrédients, mots, remplacements, régions.
create table public.search_entries (
  kind text not null check (kind in ('recette', 'ingredient', 'mot', 'remplacement', 'region')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  subtitle text not null default '',
  -- Noms affichables et leur forme normalisée (même ordre) : une saisie égale à un nom gagne.
  labels text[] not null,
  names text[] not null check (cardinality(names) = cardinality(labels)),
  -- Tout ce qui fait trouver le document, normalisé (minuscules, sans accents ni ponctuation).
  terms text not null,
  region_id text references public.regions (id),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (kind, slug)
);

create index substitutions_from_slug_idx on public.substitutions (from_slug);
create index recipe_ingredients_glossary_slug_idx on public.recipe_ingredients (glossary_slug);
create index search_entries_region_id_idx on public.search_entries (region_id);
create index search_entries_terms_trgm_idx on public.search_entries
  using gin (terms extensions.gin_trgm_ops);

create trigger glossary_entries_maj before update on public.glossary_entries
  for each row execute function public.maj_updated_at();
create trigger substitutions_maj before update on public.substitutions
  for each row execute function public.maj_updated_at();
create trigger recipe_ingredients_maj before update on public.recipe_ingredients
  for each row execute function public.maj_updated_at();
create trigger search_entries_maj before update on public.search_entries
  for each row execute function public.maj_updated_at();

alter table public.glossary_entries enable row level security;
alter table public.substitutions enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.search_entries enable row level security;

create policy "lexique lisible par tous" on public.glossary_entries
  for select to anon, authenticated using (true);
create policy "remplacements lisibles par tous" on public.substitutions
  for select to anon, authenticated using (true);
create policy "ingrédients des fiches lisibles par tous" on public.recipe_ingredients
  for select to anon, authenticated using (true);
create policy "index de recherche lisible par tous" on public.search_entries
  for select to anon, authenticated using (true);

revoke insert, update, delete, truncate on
  public.glossary_entries, public.substitutions, public.recipe_ingredients, public.search_entries
  from anon, authenticated;

-- Forme de recherche d'un texte : minuscules, sans accents ni ligatures (œ → oe), ponctuation en
-- espaces. Doit rester identique à `normaliser()` de src/lib/contenu/lexique.ts (testé des deux côtés).
create or replace function public.normaliser(p_texte text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select btrim(regexp_replace(
    extensions.unaccent('extensions.unaccent'::regdictionary, lower(coalesce(p_texte, ''))),
    '[^a-z0-9]+', ' ', 'g'
  ));
$$;

-- Recherche universelle (CA4.1 à CA4.3, CA4.7) : tolère accents, fautes légères et autres noms.
-- Renvoie au plus `p_par_genre` résultats par genre, avec le total de chaque genre (onglets).
-- Score : 3 = nom exact, 2 = début d'un nom, sinon proximité des trigrammes (0 à 1).
-- Les proximités faibles (0,4 à 0,55) ne servent que si rien de mieux n'est trouvé : « cumun »
-- trouve le cumin, mais « garam » ne ramène pas « garlic ».
create or replace function public.rechercher(
  p_texte text,
  p_genre text default null,
  p_par_genre integer default 5
)
returns table (
  genre text,
  slug text,
  titre text,
  sous_titre text,
  region_id text,
  donnees jsonb,
  score real,
  nom_trouve text,
  total bigint
)
language sql
stable
parallel safe
security invoker
set search_path = ''
set pg_trgm.word_similarity_threshold = 0.4
as $$
  with saisie as (
    select public.normaliser(left(coalesce(p_texte, ''), 100)) as t
  ),
  trouves as (
    select
      e.kind, e.slug, e.title, e.subtitle, e.region_id, e.data, e.labels, e.names,
      case
        when s.t = any (e.names) then 3.0
        when exists (select 1 from unnest(e.names) n where n like s.t || '%') then 2.0
        else extensions.word_similarity(s.t, e.terms)
      end::real as score,
      s.t
    from public.search_entries e
    cross join saisie s
    where length(s.t) >= 2
      and (p_genre is null or e.kind = p_genre)
      and (s.t operator(extensions.<%) e.terms or e.terms like '%' || s.t || '%')
  ),
  retenus as (
    select t.*
    from (select t.*, max(t.score) over () as meilleur from trouves t) t
    where t.score >= 0.55 or t.meilleur < 0.55
  ),
  classes as (
    select
      r.*,
      row_number() over (partition by r.kind order by r.score desc, r.title) as rang,
      count(*) over (partition by r.kind) as total
    from retenus r
  )
  select
    c.kind, c.slug, c.title, c.subtitle, c.region_id, c.data, c.score,
    (select x.libelle
       from unnest(c.labels, c.names) with ordinality as x (libelle, nom, rang)
       order by extensions.similarity(c.t, x.nom) desc, x.rang
       limit 1),
    c.total
  from classes c
  where c.rang <= least(greatest(coalesce(p_par_genre, 5), 1), 50)
  order by c.score desc, c.kind, c.title;
$$;

-- « Avec ce que j'ai » (CA4.4) : fiches triées par part d'ingrédients présents.
-- Un ingrédient remplaçable par ce qu'on a (ou par le placard) compte comme présent, et c'est dit.
-- Les ingrédients facultatifs et, si `p_placard`, ceux du placard de base ne sont pas comptés.
create or replace function public.avec_ce_que_jai(
  p_ingredients text[],
  p_placard boolean default true,
  p_limite integer default 20
)
returns table (
  slug text,
  region_id text,
  titre text,
  minutes integer,
  statut text,
  presents integer,
  total integer,
  remplaces jsonb,
  manques jsonb
)
language sql
stable
parallel safe
security invoker
set search_path = ''
as $$
  with mes as (
    select array(
      select distinct x from unnest(coalesce(p_ingredients, '{}'::text[])) x limit 30
    ) as liste
  ),
  dispo as (
    select m.liste || array(
      select g.slug from public.glossary_entries g where coalesce(p_placard, true) and g.pantry
    ) as liste
    from mes m
  ),
  -- L'état de chaque entrée du lexique, calculé une seule fois (quelques centaines de lignes).
  etats as (
    select
      g.slug, g.name,
      g.slug = any (m.liste) as present,
      (select sb.label
         from public.substitutions sb
         where sb.from_slug = g.slug and not sb.omit
           and cardinality(sb.to_slugs) > 0 and sb.to_slugs <@ d.liste
         order by sb.position
         limit 1) as remplace_par,
      exists (select 1 from public.substitutions sb
              where sb.from_slug = g.slug and sb.omit) as omissible
    from public.glossary_entries g
    cross join mes m
    cross join dispo d
    where not (coalesce(p_placard, true) and g.pantry)
  ),
  -- Seules les fiches qui ont au moins un de mes ingrédients sont examinées.
  candidates as (
    select distinct ri.recipe_id
    from public.recipe_ingredients ri, mes m
    where ri.glossary_slug = any (m.liste)
  ),
  lignes as (
    select ri.recipe_id, ri.glossary_slug, ri.to_taste, e.name, e.present, e.remplace_par, e.omissible
    from candidates c
    join public.recipe_ingredients ri on ri.recipe_id = c.recipe_id
    join etats e on e.slug = ri.glossary_slug
    where not ri.optional
  ),
  par_fiche as (
    select
      l.recipe_id,
      count(*) as total,
      count(*) filter (where l.present or l.remplace_par is not null) as presents,
      jsonb_agg(jsonb_build_object('slug', l.glossary_slug, 'nom', l.name, 'par', l.remplace_par)
                order by l.name)
        filter (where not l.present and l.remplace_par is not null) as remplaces,
      jsonb_agg(jsonb_build_object('slug', l.glossary_slug, 'nom', l.name,
                                   'a_gouter', l.to_taste, 'omissible', l.omissible)
                order by l.to_taste, l.name)
        filter (where not l.present and l.remplace_par is null) as manques
    from lignes l
    group by l.recipe_id
  )
  select
    r.slug, r.region_id, v.content ->> 'titre', r.prep_min + r.cook_min, r.status,
    p.presents::integer, p.total::integer,
    coalesce(p.remplaces, '[]'::jsonb), coalesce(p.manques, '[]'::jsonb)
  from par_fiche p
  join public.recipes r on r.id = p.recipe_id
  join public.recipe_versions v on v.id = r.current_version_id
  order by p.presents::real / p.total desc, r.prep_min + r.cook_min, r.slug
  limit least(greatest(coalesce(p_limite, 20), 1), 50);
$$;

revoke execute on function public.normaliser(text) from public;
revoke execute on function public.rechercher(text, text, integer) from public;
revoke execute on function public.avec_ce_que_jai(text[], boolean, integer) from public;
grant execute on function public.normaliser(text) to anon, authenticated;
grant execute on function public.rechercher(text, text, integer) to anon, authenticated;
grant execute on function public.avec_ce_que_jai(text[], boolean, integer) to anon, authenticated;
