-- Dal tadka : la fiche repasse sous son fichier du dépôt, une seule fois, pour recevoir ses textes courts.
-- Des essais dans le site l'en avaient détachée (fiche_importee), et restaurer l'ancienne version ne
-- suffit pas : une restauration a un auteur. Si le texte en ligne est exactement celui d'un import, la
-- fiche pointe de nouveau sur cette version importée, et l'import qui suit les migrations la met à jour.
-- Si quelqu'un a changé la fiche entre-temps, rien ne bouge. L'historique garde toutes ses versions.
do $$
declare
  r record;
  importee uuid;
begin
  select f.id, v.content, v.sources into r
  from public.recipes f join public.recipe_versions v on v.id = f.current_version_id
  where f.slug = 'dal-tadka' and not public.fiche_importee(f.id)
  for update of f;
  if not found then return; end if;

  select i.id into importee
  from public.recipe_versions i
  where i.recipe_id = r.id and i.author_id is null and i.proposal_id is null and not i.verified
    and i.content = r.content and i.sources = r.sources
  order by i.created_at desc
  limit 1;
  if importee is null then
    raise warning 'dal tadka : le texte en ligne ne vient pas d''un import, la fiche reste telle quelle';
    return;
  end if;
  perform public.appliquer_version(importee);
end
$$;
