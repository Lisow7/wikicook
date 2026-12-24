-- « Publié sans relecture » (planche « À faire », 2026-12-24) : les petites corrections parties en
-- ligne d'elles-mêmes depuis 7 jours, pour qu'un relecteur les voie passer et puisse revenir en
-- arrière. Une correction n'y est plus dès que la fiche entière a été vérifiée ou remise comme avant.
create function public.publiees_sans_relecture()
returns table (
  id uuid, region text, slug text, titre text, auteur text, publiee_le timestamptz,
  version_avant uuid, actuelle boolean, a_moi boolean, avant jsonb, apres jsonb
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select p.id, r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug),
         coalesce(pr.pseudo, 'ancien membre'), v.created_at,
         b.id, r.current_version_id = v.id,
         p.author_id is not distinct from auth.uid(),
         b.content, v.content
    from public.proposals p
    join public.recipes r on r.id = p.recipe_id
    join public.recipe_versions v on v.id = p.version_id
    join public.recipe_versions b on b.id = p.base_version_id
    left join public.profiles pr on pr.id = p.author_id
   where p.status = 'published'
     and v.created_at > now() - interval '7 days'
     and not exists (select 1 from public.reviews w where w.proposal_id = p.id)
     and not exists (
       select 1 from public.recipe_versions s
        where s.recipe_id = p.recipe_id and s.created_at > v.created_at
          and (s.content = b.content or (s.verified and s.proposal_id is null)))
   order by v.created_at desc
   limit 20;
end
$$;

revoke execute on function public.publiees_sans_relecture() from public, anon, authenticated;
grant execute on function public.publiees_sans_relecture() to authenticated;
