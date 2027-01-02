-- Deux oublis trouvés par la relecture du code du 2 janvier 2027.
-- 1. Un ingrédient renommé sans changer son lien au lexique gardait les allergènes de l'ancien nom et
--    pouvait être publié tout de suite : il est maintenant relu, en tête de file.
create or replace function public.classer_modification(p_avant jsonb, p_apres jsonb, p_fiche_sensible boolean)
returns table (categories text[], alerts jsonb, urgency smallint)
language plpgsql stable set search_path = ''
as $$
declare
  cats text[] := '{}';
  al jsonb := '[]'::jsonb;
  a_contient text[]; n_contient text[]; a_peut text[]; n_peut text[];
  retires text[]; inconnus text[]; renommes text[];
  a_dur integer; n_dur integer; a_tmax integer; n_tmax integer;
  touche_recette boolean;
begin
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into a_contient
    from public.ingredients_de(p_avant) i, unnest(i.contient) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into n_contient
    from public.ingredients_de(p_apres) i, unnest(i.contient) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into a_peut
    from public.ingredients_de(p_avant) i, unnest(i.peut_contenir) x;
  select coalesce(array_agg(distinct x) filter (where x is not null), '{}') into n_peut
    from public.ingredients_de(p_apres) i, unnest(i.peut_contenir) x;

  -- Allergène retiré : alerte en tête de file.
  select coalesce(array_agg(x), '{}') into retires from unnest(a_contient) x where not x = any (n_contient);
  if cardinality(retires) > 0 then
    cats := array_append(cats, 'securite');
    al := al || jsonb_build_object('code', 'allergene_retire', 'detail', array_to_string(retires, ', '));
  end if;
  if a_contient is distinct from n_contient or a_peut is distinct from n_peut then
    cats := array_append(cats, 'allergenes');
  end if;

  -- Ingrédient sans entrée du lexique : ses allergènes sont inconnus.
  select coalesce(array_agg(distinct i.entree), '{}') into inconnus
    from public.ingredients_de(p_apres) i where not i.connu;
  if cardinality(inconnus) > 0 then
    cats := array_append(cats, 'ingredient_inconnu');
    al := al || jsonb_build_object('code', 'ingredient_non_relie', 'detail', array_to_string(inconnus, ', '));
  end if;

  -- Nom changé, même entrée du lexique : les allergènes affichés restent ceux de l'ancien nom
  -- (« huile neutre » devenue « huile de sésame » sans changer le lien).
  with noms as (
    select p.quand, i ->> 'id' as id, coalesce(i ->> 'lexique', i ->> 'id') as entree, i ->> 'nom' as nom
      from (values ('avant', p_avant), ('apres', p_apres)) as p(quand, c),
           jsonb_array_elements(coalesce(p.c -> 'ingredients', '[]'::jsonb)) as grp,
           jsonb_array_elements(grp -> 'liste') as i
  )
  select coalesce(array_agg(a.nom || ' → ' || n.nom order by a.id), '{}') into renommes
    from noms a join noms n on n.id = a.id and n.entree = a.entree
   where a.quand = 'avant' and n.quand = 'apres' and lower(btrim(a.nom)) <> lower(btrim(n.nom));
  if cardinality(renommes) > 0 then
    cats := array_append(cats, 'ingredient_renomme');
    al := al || jsonb_build_object('code', 'ingredient_renomme', 'detail', array_to_string(renommes, ', '));
  end if;

  -- Cuisson : temps ou températures changés ; baisse de plus de 25 % = alerte.
  if public.durees_de(p_avant) is distinct from public.durees_de(p_apres)
     or (p_avant -> 'cuisson_min') is distinct from (p_apres -> 'cuisson_min')
     or public.temperatures_de(p_avant) is distinct from public.temperatures_de(p_apres) then
    cats := array_append(cats, 'cuisson');
  end if;
  select coalesce(sum(x), 0) into a_dur from unnest(public.durees_de(p_avant)) x;
  select coalesce(sum(x), 0) into n_dur from unnest(public.durees_de(p_apres)) x;
  if a_dur > 0 and n_dur < a_dur * 0.75 then
    al := al || jsonb_build_object('code', 'cuisson_baisse', 'detail', a_dur || ' → ' || n_dur || ' min');
  elsif coalesce((p_avant ->> 'cuisson_min')::numeric, 0) > 0
        and coalesce((p_apres ->> 'cuisson_min')::numeric, 0) < (p_avant ->> 'cuisson_min')::numeric * 0.75 then
    al := al || jsonb_build_object('code', 'cuisson_baisse',
      'detail', (p_avant ->> 'cuisson_min') || ' → ' || (p_apres ->> 'cuisson_min') || ' min');
  end if;
  select max(x) into a_tmax from unnest(public.temperatures_de(p_avant)) x;
  select max(x) into n_tmax from unnest(public.temperatures_de(p_apres)) x;
  if a_tmax is not null and n_tmax is not null and n_tmax < a_tmax * 0.75 then
    al := al || jsonb_build_object('code', 'temperature_baisse', 'detail', a_tmax || ' → ' || n_tmax || ' °C');
  end if;

  -- Doses de sel, d'alcool, de piment.
  if exists (
    select 1 from (
      select entree, quantite, unite from public.ingredients_de(p_avant) where public.dose_sensible(entree)
      except all
      select entree, quantite, unite from public.ingredients_de(p_apres) where public.dose_sensible(entree)
    ) d
  ) or exists (
    select 1 from (
      select entree, quantite, unite from public.ingredients_de(p_apres) where public.dose_sensible(entree)
      except all
      select entree, quantite, unite from public.ingredients_de(p_avant) where public.dose_sensible(entree)
    ) d
  ) then
    cats := array_append(cats, 'dosage');
  end if;

  -- Fiche sensible : tout changement d'ingrédient ou d'étape est relu.
  touche_recette := (p_avant -> 'ingredients') is distinct from (p_apres -> 'ingredients')
                 or (p_avant -> 'temps') is distinct from (p_apres -> 'temps');
  if p_fiche_sensible and touche_recette then
    cats := array_append(cats, 'fiche_sensible');
  end if;

  categories := cats;
  alerts := al;
  urgency := case
    when cats && array['securite', 'allergenes', 'ingredient_inconnu'] or jsonb_array_length(al) > 0 then 1
    when cats && array['cuisson', 'dosage', 'fiche_sensible'] then 2
    when cardinality(cats) > 0 then 3
    else 4 end;
  return next;
end
$$;

-- 2. Une restauration n'a qu'un auteur pour se distinguer d'un import. Si ce compte est supprimé,
--    l'auteur disparaît et l'import suivant l'écrasait : le motif de l'import fait foi.
create or replace function public.fiche_importee(p_recette uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select v.author_id is null and v.proposal_id is null and not v.verified
           and v.reason = 'Import de la fiche d’amorçage'
    from public.recipes r join public.recipe_versions v on v.id = r.current_version_id
    where r.id = p_recette), true)
$$;
