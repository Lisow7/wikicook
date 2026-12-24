-- Deux états (planche « À faire », 2026-12-24) : une fiche est en ligne, ou vérifiée en entier.
-- Avant, accepter une seule modification marquait toute la fiche vérifiée, et une restauration
-- reprenait la vérification d'autrefois. Désormais, seule la relecture complète vérifie
-- (verifier_version), et tout changement sensible ou toute restauration la fait tomber.

-- Une proposition en attente ne change rien à la fiche en ligne : elle garde son état.
create or replace function public.recalculer_statut(p_recette uuid) returns void
language sql security definer set search_path = ''
as $$
  update public.recipes r set status = case
    when (select v.verified from public.recipe_versions v where v.id = r.current_version_id) then 'verified'
    else 'draft' end
  where r.id = p_recette
$$;

-- Décider d'une proposition : seule la valeur de `verified` change.
create or replace function public.decider_proposition(p_id uuid, p_decision text, p_motif text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  p record;
  rec record;
  ver uuid;
  garde boolean;
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  if p_decision not in ('validated', 'asked', 'refused') then
    raise exception 'décision inconnue' using errcode = '22023';
  end if;
  if p_decision <> 'validated' and char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into p from public.proposals where id = p_id for update;
  if not found or p.status not in ('pending', 'asked') then
    raise exception 'proposition introuvable ou déjà traitée' using errcode = 'P0002';
  end if;
  select * into rec from public.recipes where id = p.recipe_id for update;

  -- Le trigger refuse ici une auto-relecture interdite, avant tout changement.
  insert into public.reviews (proposal_id, reviewer_id, decision, reason)
  values (p_id, auth.uid(), p_decision, nullif(btrim(coalesce(p_motif, '')), ''));

  if p_decision = 'validated' then
    if rec.current_version_id is distinct from p.base_version_id then
      raise exception 'la fiche a changé depuis cette proposition' using errcode = '40001';
    end if;
    -- Relue pour autre chose que « compte récent » (allergène, cuisson, dose…) : la fiche entière est
    -- à vérifier de nouveau. Sinon elle garde son état.
    select v.verified and p.categories <@ array['nouveau_compte'] into garde
      from public.recipe_versions v where v.id = p.base_version_id;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p.recipe_id, p.author_id, p.reason, p.content, p.sources,
            public.empreinte(p.content || jsonb_build_object('sources', p.sources, 'proposition', p_id)),
            garde, p_id)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver, decided_by = auth.uid(),
           decided_at = now(), decision_reason = nullif(btrim(coalesce(p_motif, '')), '')
     where id = p_id;
    perform public.appliquer_version(ver);
  else
    update public.proposals set status = case p_decision when 'asked' then 'asked' else 'refused' end,
           decided_by = auth.uid(), decided_at = now(), decision_reason = btrim(p_motif)
     where id = p_id;
    perform public.recalculer_statut(p.recipe_id);
  end if;

  perform public.journaliser('proposition_' || p_decision, p_id::text,
    jsonb_build_object('fiche', rec.slug, 'auto', p.author_id = auth.uid()));
  return ver;
end
$$;

-- Restaurer : la nouvelle version n'est jamais vérifiée d'avance.
create or replace function public.restaurer_version(p_version uuid, p_motif text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
  ver uuid;
begin
  if not public.est_relecteur() then raise exception 'réservé aux relecteurs' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into v from public.recipe_versions where id = p_version;
  if not found then raise exception 'version inconnue' using errcode = 'P0002'; end if;
  perform 1 from public.recipes where id = v.recipe_id for update;
  insert into public.reviews (version_id, reviewer_id, decision, reason)
  values (p_version, auth.uid(), 'restored', btrim(p_motif));
  insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified)
  values (v.recipe_id, auth.uid(), btrim(p_motif), v.content, v.sources,
          public.empreinte(v.content || jsonb_build_object('sources', v.sources, 'restauree', now())), false)
  returning id into ver;
  perform public.appliquer_version(ver);
  perform public.journaliser('version_restauree', p_version::text, jsonb_build_object('nouvelle', ver));
  return ver;
end
$$;

-- Les fiches lues par le site disent depuis quand elles sont vérifiées : la première version
-- vérifiée depuis la dernière qui ne l'était pas (une petite correction ne change pas la date).
drop function public.fiches_publiees();
create function public.fiches_publiees()
returns table (region text, slug text, statut text, contenu jsonb, maj_le timestamptz, verifiee_le timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select r.region_id, r.slug, r.status, v.content, v.created_at,
         case when v.verified then (
           select min(w.created_at) from public.recipe_versions w
            where w.recipe_id = r.id and w.verified
              and w.created_at > coalesce((
                select max(n.created_at) from public.recipe_versions n
                 where n.recipe_id = r.id and not n.verified), '-infinity'))
         end
    from public.recipes r
    join public.recipe_versions v on v.id = r.current_version_id
   order by r.region_id, r.slug
$$;

revoke execute on function public.fiches_publiees() from public;
grant execute on function public.fiches_publiees() to anon, authenticated;

-- Les fiches « à relire » d'aujourd'hui reprennent leur vrai état, dans l'index de recherche aussi.
select public.recalculer_statut(id), public.recalculer_derives(id) from public.recipes;
