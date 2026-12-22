-- CA4.6 : la recherche répond en moins de 300 ms côté base (95e centile), sur 1 000 fiches générées.
-- Lancé par la CI après l'import des fiches réelles (base jetable), dans une transaction annulée.
--   psql "$URL" -v ON_ERROR_STOP=1 -f supabase/perf/mesurer-recherche.sql
begin;

-- 1 000 fiches générées, chacune avec 8 à 16 ingrédients pris dans le lexique réel.
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
select 'fiche-generee-' || i, (select id from public.regions order by position offset (i % 8) limit 1),
       4, 10 + i % 30, 15 + i % 60, 'easy', 1 + i % 3
from generate_series(1, 1000) i;

insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
select r.id, 'fiche générée', jsonb_build_object('titre', 'Fiche générée ' || r.slug), '[]'::jsonb,
       encode(sha256(convert_to(r.slug, 'UTF8')), 'hex')
from public.recipes r where r.slug like 'fiche-generee-%';

update public.recipes r set current_version_id = v.id
from public.recipe_versions v where v.recipe_id = r.id and r.slug like 'fiche-generee-%';

insert into public.recipe_ingredients (recipe_id, glossary_slug, optional, to_taste)
select r.id, g.slug, false, false
from public.recipes r
cross join lateral (
  select slug from public.glossary_entries
  where category in ('ingredients', 'fruits-et-legumes', 'herbes-et-epices')
  order by md5(r.slug || slug) limit 8 + (hashtext(r.slug) & 7)
) g
where r.slug like 'fiche-generee-%';

insert into public.search_entries (kind, slug, title, labels, names, terms, region_id, data)
select 'recette', r.slug, 'Fiche générée ' || r.slug, array['Fiche générée ' || r.slug],
       array[public.normaliser('Fiche générée ' || r.slug)],
       public.normaliser('Fiche générée ' || r.slug) || ' ' ||
         (select string_agg(public.normaliser(g.name), ' ')
          from public.recipe_ingredients ri join public.glossary_entries g on g.slug = ri.glossary_slug
          where ri.recipe_id = r.id),
       r.region_id, '{}'::jsonb
from public.recipes r where r.slug like 'fiche-generee-%';

analyze public.recipes, public.recipe_ingredients, public.search_entries, public.substitutions;

do $$
declare
  requetes text[] := array[
    $q$select * from public.rechercher('cilantro', null, 5)$q$,
    $q$select * from public.rechercher('asa foetida', null, 5)$q$,
    $q$select * from public.rechercher('lentiles', 'recette', 20)$q$,
    $q$select * from public.avec_ce_que_jai(array['lentilles-corail', 'oignon', 'tomate', 'ail', 'cumin', 'curcuma', 'gingembre'], true, 20)$q$
  ];
  q text;
  debut timestamptz;
  durees double precision[];
  p95 double precision;
  echecs text := '';
begin
  foreach q in array requetes loop
    durees := '{}';
    for i in 1..40 loop
      debut := clock_timestamp();
      execute 'select count(*) from (' || q || ') x';
      durees := durees || extract(epoch from clock_timestamp() - debut) * 1000;
    end loop;
    select percentile_cont(0.95) within group (order by d) into p95 from unnest(durees) d;
    raise notice '% ms (95e centile) : %', round(p95::numeric, 1), q;
    if p95 >= 300 then echecs := echecs || q || ' ; '; end if;
  end loop;
  if echecs <> '' then
    raise exception 'Trop lent (≥ 300 ms) : %', echecs;
  end if;
end;
$$;

rollback;
