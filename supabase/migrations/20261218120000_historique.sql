-- Historique d'une fiche et contributions (jalon 5, planche J5 E1, E2, E4).
-- Ouvert à tous, sans compte : les versions publiées sont publiques. Une proposition en attente
-- n'est montrée que par sa date (son texte n'est pas relu).

create function public.historique_fiche(p_region text, p_slug text)
returns table (
  genre text, id uuid, numero integer, cree_le timestamptz, auteur text, importee boolean,
  motif text, verifiee boolean, courante boolean, statut text
)
language sql stable security definer set search_path = ''
as $$
  with r as (
    select id, current_version_id from public.recipes where region_id = p_region and slug = p_slug
  ), v as (
    select v.*, row_number() over (order by v.created_at, v.id)::integer as n
      from public.recipe_versions v join r on r.id = v.recipe_id
  )
  select 'version', v.id, v.n, v.created_at, pr.pseudo,
         v.author_id is null and v.reason like 'Import%', v.reason, v.verified,
         v.id = (select current_version_id from r), null
    from v left join public.profiles pr on pr.id = v.author_id
  union all
  select 'proposition', null, null, p.created_at, null, false, null, false, false, p.status
    from public.proposals p join r on r.id = p.recipe_id
   where p.status in ('pending', 'asked')
  order by 4 desc
$$;

-- Le contenu d'une version publiée, pour comparer deux versions.
create function public.version_fiche(p_version uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select content from public.recipe_versions where id = p_version
$$;

-- « Ma participation », onglet Contributions : ses propositions et la réponse du relecteur.
create function public.mes_propositions()
returns table (
  id uuid, region text, slug text, titre text, statut text, motif text, reponse text,
  cree_le timestamptz, decide_le timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select p.id, r.region_id, r.slug, coalesce(p.content ->> 'titre', r.slug), p.status, p.reason,
         p.decision_reason, p.created_at, p.decided_at
    from public.proposals p join public.recipes r on r.id = p.recipe_id
   where p.author_id = auth.uid()
   order by p.created_at desc
   limit 100
$$;

revoke execute on function public.historique_fiche(text, text), public.version_fiche(uuid),
  public.mes_propositions() from public, anon, authenticated;
grant execute on function public.historique_fiche(text, text), public.version_fiche(uuid)
  to anon, authenticated;
grant execute on function public.mes_propositions() to authenticated;
