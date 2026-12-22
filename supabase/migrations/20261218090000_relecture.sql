-- Espace relecteur (jalon 5, planche J5 D1-D4) : la file des propositions et des signalements à
-- traiter, et le bilan du jour. Lecture seule ; les décisions passent par decider_proposition
-- et traiter_signalement (migration contribuer).

-- Propositions en attente, de la plus urgente à la plus ancienne, avec la version de départ.
create function public.file_relecture()
returns table (
  id uuid, recette uuid, region text, slug text, titre text, auteur text, auteur_n integer,
  motif text, categories text[], alertes jsonb, urgence smallint, statut text, cree_le timestamptz,
  avant jsonb, apres jsonb, a_jour boolean, a_moi boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select p.id, p.recipe_id, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug),
         coalesce(pr.pseudo, 'ancien membre'),
         case when p.author_id is null then 1
              else (select count(*)::integer from public.proposals q
                     where q.author_id = p.author_id and q.created_at <= p.created_at) end,
         p.reason, p.categories, p.alerts, p.urgency, p.status, p.created_at,
         v.content, p.content,
         r.current_version_id = p.base_version_id,
         p.author_id is not distinct from auth.uid()
    from public.proposals p
    join public.recipes r on r.id = p.recipe_id
    join public.recipe_versions v on v.id = p.base_version_id
    left join public.profiles pr on pr.id = p.author_id
   where p.status in ('pending', 'asked')
   order by p.urgency, p.created_at;
end
$$;

-- Signalements à traiter : les erreurs pour les relecteurs, l'illicite (nom, e-mail) pour l'admin.
create function public.signalements_relecture()
returns table (
  id uuid, numero bigint, code text, genre text, region text, slug text, titre text, cible text,
  type text, ecrit text, juste text, comment text[], explication text, nom text, email text,
  bonne_foi boolean, bandeau boolean, statut text, reponse text, cree_le timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  admin boolean := public.mon_role() = 'admin';
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select s.id, s.number, public.code_suivi(s.user_id), s.kind, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug), s.target,
         coalesce(s.error_type, s.illegal_type), s.written, s.correct, s.how, s.explanation,
         case when admin then s.reporter_name end, case when admin then s.reporter_email end,
         s.good_faith, s.warning, s.status, s.reply, s.created_at
    from public.reports s
    left join public.recipes r on r.id = s.recipe_id
    left join public.recipe_versions v on v.id = r.current_version_id
   where s.status in ('received', 'in_progress')
     and (s.kind = 'error' or admin)
   order by s.warning desc, s.created_at;
end
$$;

-- Ce que la personne a relu aujourd'hui (écran « Tout est relu »).
create function public.bilan_relecture()
returns table (validees integer, demandes integer, refusees integer)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select count(*) filter (where decision = 'validated')::integer,
         count(*) filter (where decision = 'asked')::integer,
         count(*) filter (where decision = 'refused')::integer
    from public.reviews
   where reviewer_id = auth.uid() and proposal_id is not null
     and created_at >= date_trunc('day', now());
end
$$;

revoke execute on function public.file_relecture(), public.signalements_relecture(),
  public.bilan_relecture() from public, anon, authenticated;
grant execute on function public.file_relecture(), public.signalements_relecture(),
  public.bilan_relecture() to authenticated;

-- Fiches qui affichent le bandeau « Allergène en vérification » (planche F4) : un signalement
-- d'allergène ouvert, tant qu'un relecteur ne l'a pas retiré. Lu par les pages publiques.
create function public.fiches_en_alerte()
returns table (region text, slug text)
language sql stable security definer set search_path = ''
as $$
  select distinct r.region_id, r.slug
    from public.reports s
    join public.recipes r on r.id = s.recipe_id
   where s.warning and s.status in ('received', 'in_progress')
$$;

revoke execute on function public.fiches_en_alerte() from public;
grant execute on function public.fiches_en_alerte() to anon, authenticated;
