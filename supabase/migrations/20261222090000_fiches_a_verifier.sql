-- Fiches à vérifier (planche « Fiches à vérifier », 2026-12-17) : l'espace relecteur liste les fiches
-- dont la version courante n'est pas vérifiée, et en vérifie une sans la modifier.
-- La vérification crée une copie vérifiée (verifier_fiche) : la fiche n'est plus pilotée par son
-- fichier du dépôt ensuite (fiche_importee). « Annuler » passe par restaurer_version.

create function public.fiches_a_verifier()
returns table (
  recette uuid, version uuid, region text, slug text, titre text,
  numero integer, sources integer, depuis timestamptz, a_moi boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select r.id, v.id, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug),
         (select count(*)::integer from public.recipe_versions w
           where w.recipe_id = r.id and w.created_at <= v.created_at),
         jsonb_array_length(v.sources),
         v.created_at,
         v.author_id is not distinct from auth.uid()
    from public.recipes r
    join public.recipe_versions v on v.id = r.current_version_id
   where not v.verified
   order by v.created_at, r.slug;
end
$$;

-- Vérifier une version précise : refuse si la fiche a changé entre-temps (40001), et un relecteur
-- ne vérifie pas sa propre version, sauf l'admin (même règle que pour les propositions).
-- Renvoie la nouvelle version courante.
create function public.verifier_version(p_version uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
  courante uuid;
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  select * into v from public.recipe_versions where id = p_version;
  if not found then raise exception 'version inconnue' using errcode = 'P0002'; end if;
  select current_version_id into courante from public.recipes where id = v.recipe_id for update;
  if courante is distinct from p_version then
    raise exception 'la fiche a changé depuis' using errcode = '40001';
  end if;
  if v.verified then return p_version; end if;
  if v.author_id is not distinct from auth.uid() and public.mon_role() <> 'admin' then
    raise exception 'on ne vérifie pas sa propre version' using errcode = '42501';
  end if;
  perform public.verifier_fiche(v.recipe_id);
  select current_version_id into courante from public.recipes where id = v.recipe_id;
  return courante;
end
$$;

revoke all on function public.fiches_a_verifier(), public.verifier_version(uuid)
  from public, anon, authenticated;
grant execute on function public.fiches_a_verifier(), public.verifier_version(uuid) to authenticated;
