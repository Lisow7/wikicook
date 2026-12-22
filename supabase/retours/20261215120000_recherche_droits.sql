-- Retour arrière de 20261215120000_recherche_droits.sql (les droits par défaut éventuels restent).
revoke select on
  public.glossary_entries,
  public.substitutions,
  public.recipe_ingredients,
  public.search_entries
from anon, authenticated;
