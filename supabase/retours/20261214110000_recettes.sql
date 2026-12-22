-- Retour arrière de 20261214110000_recettes.sql.
-- À appliquer à la main seulement, après accord : supprime les fiches importées et leur historique.

drop table if exists public.recipes cascade;
drop table if exists public.recipe_versions cascade;
drop table if exists public.regions cascade;
drop function if exists public.maj_updated_at();
