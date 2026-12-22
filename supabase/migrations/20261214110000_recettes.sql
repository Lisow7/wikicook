-- Recettes (SPEC § 7) : régions, fiches et versions des fiches.
-- Lecture publique ; aucune écriture pour les visiteurs ni les membres pour l'instant :
-- les fiches d'amorçage sont importées par la CI (rôle propriétaire), l'éditeur arrive au jalon 5.

create or replace function public.maj_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.maj_updated_at() from public, anon, authenticated;

create table public.regions (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position smallint not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  region_id text not null references public.regions (id),
  status text not null default 'draft' check (status in ('draft', 'to_review', 'verified')),
  servings smallint not null check (servings between 1 and 50),
  prep_min smallint not null check (prep_min between 0 and 1440),
  cook_min smallint not null check (cook_min between 0 and 1440),
  level text not null check (level in ('easy', 'medium', 'hard')),
  price smallint not null check (price between 1 and 3),
  current_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Une version n'est jamais modifiée ni supprimée : l'historique d'une fiche est complet.
create table public.recipe_versions (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete restrict,
  author_id uuid references auth.users (id) on delete set null,
  reason text not null check (length(reason) between 1 and 500),
  content jsonb not null,
  sources jsonb not null check (jsonb_typeof(sources) = 'array'),
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, content_hash)
);

alter table public.recipes
  add constraint recipes_current_version_fk
  foreign key (current_version_id) references public.recipe_versions (id)
  deferrable initially deferred;

create index recipes_region_id_idx on public.recipes (region_id);
create index recipes_current_version_id_idx on public.recipes (current_version_id);
create index recipe_versions_recipe_id_idx on public.recipe_versions (recipe_id);
create index recipe_versions_author_id_idx on public.recipe_versions (author_id);

create trigger regions_maj before update on public.regions
  for each row execute function public.maj_updated_at();
create trigger recipes_maj before update on public.recipes
  for each row execute function public.maj_updated_at();

alter table public.regions enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_versions enable row level security;

-- Un wiki se lit sans compte : toutes les fiches et leur historique sont publics.
create policy "regions lisibles par tous" on public.regions
  for select to anon, authenticated using (true);
create policy "recettes lisibles par tous" on public.recipes
  for select to anon, authenticated using (true);
create policy "versions lisibles par tous" on public.recipe_versions
  for select to anon, authenticated using (true);

-- Défense en profondeur : même sans règle RLS, aucun droit d'écriture n'est accordé.
revoke insert, update, delete, truncate on public.regions, public.recipes, public.recipe_versions
  from anon, authenticated;
