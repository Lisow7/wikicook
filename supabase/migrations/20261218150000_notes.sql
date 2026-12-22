-- Étoiles en fin de recette (jalon 5, planche J5 E3) : ce que la fiche publique affiche.
-- La moyenne n'apparaît qu'à partir de 3 avis (choix de Lisow) ; aucune note individuelle.
create function public.notes_publiques()
returns table (region text, slug text, moyenne numeric, avis integer)
language sql stable security definer set search_path = ''
as $$
  select r.region_id, r.slug, round(avg(n.stars), 1), count(*)::integer
    from public.ratings n join public.recipes r on r.id = n.recipe_id
   group by r.region_id, r.slug
  having count(*) >= 3
$$;

revoke execute on function public.notes_publiques() from public, anon, authenticated;
grant execute on function public.notes_publiques() to anon, authenticated;
