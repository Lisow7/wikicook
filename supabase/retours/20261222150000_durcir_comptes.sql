-- Retour arrière de 20261222150000_durcir_comptes.sql.
grant select on public.recipe_versions to anon, authenticated;
alter table public.proposals drop constraint if exists proposals_sources_taille;
drop trigger if exists user_items_limite_changement on public.user_items;
drop trigger if exists user_items_limite_ajout on public.user_items;
drop function if exists public.limiter_carnet();
grant insert on public.profiles to authenticated;
