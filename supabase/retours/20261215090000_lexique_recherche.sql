-- Retour arrière de 20261215090000_lexique_recherche.sql.
-- À appliquer à la main seulement, après accord : supprime le lexique importé et l'index de recherche.

drop function if exists public.avec_ce_que_jai(text[], boolean, integer);
drop function if exists public.rechercher(text, text, integer);
drop function if exists public.normaliser(text);
drop table if exists public.search_entries cascade;
drop table if exists public.recipe_ingredients cascade;
drop table if exists public.substitutions cascade;
drop table if exists public.glossary_entries cascade;
