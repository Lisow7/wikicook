-- Fiches lues depuis la base par le site (jalon 5) : la version courante de chaque fiche, avec
-- son statut recalculé. Lisible par tous, comme les tables qu'elle lit.
create function public.fiches_publiees()
returns table (region text, slug text, statut text, contenu jsonb, maj_le timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select r.region_id, r.slug, r.status, v.content, v.created_at
    from public.recipes r
    join public.recipe_versions v on v.id = r.current_version_id
   order by r.region_id, r.slug
$$;

revoke execute on function public.fiches_publiees() from public;
grant execute on function public.fiches_publiees() to anon, authenticated;
