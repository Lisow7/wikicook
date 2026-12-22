-- Les relecteurs et l'admin ne sont pas des « comptes de moins de 7 jours » : leurs
-- modifications suivent les règles ordinaires (petite correction publiée tout de suite).
-- Sinon, l'admin seul relecteur verrait tout attendre sa propre relecture.
create function public.compte_recent(p_cree_le timestamptz, p_role text) returns boolean
language sql stable set search_path = ''
as $$ select p_role = 'member' and p_cree_le > now() - interval '7 days' $$;

revoke execute on function public.compte_recent(timestamptz, text) from public, anon, authenticated;

create or replace function public.proposer_modification(
  p_recette uuid, p_base uuid, p_contenu jsonb, p_sources jsonb, p_motif text
) returns table (proposal_id uuid, status text, version_id uuid, categories text[], alerts jsonb)
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  prof record;
  rec record;
  avant jsonb;
  cl record;
  prop uuid;
  ver uuid;
  verifiee boolean;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into prof from public.profiles where id = moi;
  if not found or prof.regles_ok_le is null then
    raise exception 'acceptez d''abord les règles de la communauté' using errcode = '42501';
  end if;
  perform public.consommer_limite('modifier', case when public.compte_recent(prof.created_at, prof.role) then 10 else 60 end, interval '1 hour');

  select * into rec from public.recipes where id = p_recette for update;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  if rec.current_version_id is distinct from p_base then
    raise exception 'la fiche a changé depuis le début de votre modification' using errcode = '40001';
  end if;
  perform public.verifier_contenu(p_contenu);
  if (p_contenu ->> 'slug') is distinct from rec.slug or (p_contenu ->> 'region') is distinct from rec.region_id then
    raise exception 'l''adresse et la région d''une fiche ne se changent pas ici' using errcode = '22023';
  end if;
  if jsonb_typeof(p_sources) <> 'array' or jsonb_array_length(p_sources) not between 1 and 20 then
    raise exception 'au moins une source' using errcode = '22023';
  end if;

  select content into avant from public.recipe_versions where id = p_base;
  -- Compte de moins de 7 jours : pas de nouveau lien vers un autre site (CA9.1b, planche J5).
  -- Les sources déjà présentes restent modifiables.
  if public.compte_recent(prof.created_at, prof.role) and exists (
    select 1 from jsonb_array_elements(p_sources) s
    where coalesce(s ->> 'url', '') <> ''
      and (s ->> 'url') not in (
        select coalesce(b ->> 'url', '')
        from public.recipe_versions v, jsonb_array_elements(coalesce(v.sources, '[]')) b
        where v.id = p_base)
  ) then
    raise exception 'un compte de moins de 7 jours ne peut pas ajouter de lien' using errcode = '22023';
  end if;
  if avant = p_contenu and avant -> 'sources' = p_sources then
    raise exception 'rien n''a changé' using errcode = '22023';
  end if;

  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if public.compte_recent(prof.created_at, prof.role) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
    if cl.urgency = 4 then cl.urgency := 3; end if;
  end if;

  insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources,
                                categories, alerts, urgency)
  values (p_recette, p_base, moi, btrim(p_motif), p_contenu, p_sources,
          cl.categories, cl.alerts, cl.urgency)
  returning id into prop;

  if cardinality(cl.categories) = 0 then
    -- Petite correction : publiée tout de suite. Une fiche vérifiée le reste.
    select v.verified into verifiee from public.recipe_versions v where v.id = p_base;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p_recette, moi, btrim(p_motif), p_contenu, p_sources, public.empreinte(p_contenu || jsonb_build_object('sources', p_sources, 'proposition', prop)),
            coalesce(verifiee, false), prop)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver where id = prop;
    perform public.appliquer_version(ver);
  else
    perform public.recalculer_statut(p_recette);
  end if;

  proposal_id := prop;
  status := case when ver is null then 'pending' else 'published' end;
  version_id := ver;
  categories := cl.categories;
  alerts := cl.alerts;
  return next;
end
$$;

create or replace function public.apercu_modification(p_recette uuid, p_contenu jsonb)
returns table (categories text[], alerts jsonb, urgency smallint)
language plpgsql stable security definer set search_path = ''
as $$
declare
  rec record;
  avant jsonb;
  cl record;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into rec from public.recipes where id = p_recette;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  select content into avant from public.recipe_versions where id = rec.current_version_id;
  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if exists (select 1 from public.profiles p where p.id = auth.uid() and public.compte_recent(p.created_at, p.role)) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
  end if;
  categories := cl.categories;
  alerts := cl.alerts;
  urgency := cl.urgency;
  return next;
end
$$;
