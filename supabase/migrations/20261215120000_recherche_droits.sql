-- Droits de lecture explicites pour la recherche (jalon 3).
-- Les fonctions rechercher() et avec_ce_que_jai() s'exécutent avec les droits de l'appelant (anon) :
-- il lui faut SELECT sur les tables lues. Avant, on comptait sur les droits par défaut de Supabase,
-- qui ne sont pas garantis sur tous les projets. RLS reste active : seule la lecture est permise.
grant usage on schema public to anon, authenticated;
grant usage on schema extensions to anon, authenticated;
grant select on
  public.regions,
  public.recipes,
  public.recipe_versions,
  public.glossary_entries,
  public.substitutions,
  public.recipe_ingredients,
  public.search_entries
to anon, authenticated;
