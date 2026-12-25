-- Lexique, remplacements et recherche (pgTAP) : lecture publique, aucune écriture, recherche
-- tolérante (accents, fautes, autres noms) et « avec ce que j'ai ».
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

select ok(
  (select bool_and(relrowsecurity) from pg_class where oid in (
    'public.glossary_entries'::regclass, 'public.substitutions'::regclass,
    'public.recipe_ingredients'::regclass, 'public.search_entries'::regclass)),
  'RLS activée sur les quatre tables'
);

-- Même résultat que normaliser() de src/lib/domain/normaliser.ts (lexique.test.ts).
select is(public.normaliser('Asa-Fœtida, l’ÉTÉ !'), 'asa foetida l ete', 'normaliser : accents, ligatures, ponctuation');

-- Données d'essai : une fiche, trois entrées, un remplacement.
insert into public.regions (id, position) values ('essai', 99);
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('fiche-essai', 'essai', 2, 5, 10, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select id, 'essai', '{"titre": "Fiche d’essai"}'::jsonb, '[]'::jsonb, repeat('a', 64)
  from public.recipes where slug = 'fiche-essai';
update public.recipes r set current_version_id = v.id from public.recipe_versions v
  where v.recipe_id = r.id and r.slug = 'fiche-essai';
insert into public.glossary_entries (slug, category, name, pantry, content, content_hash) values
  ('herbe-essai', 'herbes-et-epices', 'Coriandre d’essai', false, '{}', repeat('b', 64)),
  ('persil-essai', 'herbes-et-epices', 'Persil d’essai', false, '{}', repeat('c', 64)),
  ('sel-essai', 'ingredients', 'Sel d’essai', true, '{}', repeat('d', 64)),
  ('lentille-essai', 'ingredients', 'Lentille d’essai', false, '{}', repeat('e', 64));
insert into public.substitutions (from_slug, position, to_slugs, label, effect)
  values ('herbe-essai', 0, array['persil-essai'], 'Persil', 'Plus doux.');
insert into public.recipe_ingredients (recipe_id, glossary_slug, optional, to_taste)
  select id, s, false, false from public.recipes, unnest(array['herbe-essai', 'sel-essai', 'lentille-essai']) s
  where slug = 'fiche-essai';
delete from public.search_entries; -- l’index réel ne gêne pas les tests (annulé à la fin)
insert into public.search_entries (kind, slug, title, labels, names, terms) values
  ('ingredient', 'herbe-essai', 'Coriandre d’essai', array['Coriandre d’essai', 'cilantro'],
   array['coriandre d essai', 'cilantro'], 'coriandre d essai cilantro'),
  ('ingredient', 'asa-essai', 'Asa-fœtida d’essai', array['Asa-fœtida d’essai'],
   array['asa foetida d essai'], 'asa foetida d essai');

set local role anon;
select is((select count(*)::int from public.glossary_entries where slug like '%-essai'), 4, 'un visiteur lit le lexique');
select throws_ok($$insert into public.glossary_entries (slug, category, name, content, content_hash) values ('pirate', 'plats', 'x', '{}', repeat('f', 64))$$, '42501', null, 'un visiteur n’ajoute pas de mot');
select throws_ok($$update public.substitutions set label = 'x'$$, '42501', null, 'un visiteur ne change pas un remplacement');
select throws_ok($$delete from public.search_entries$$, '42501', null, 'un visiteur ne vide pas l’index');

select is((select slug from public.rechercher('cilantro') limit 1), 'herbe-essai', '« cilantro » trouve la coriandre (autre nom)');
select is((select nom_trouve from public.rechercher('cilantro') limit 1), 'cilantro', 'le nom reconnu est rendu');
select is((select slug from public.rechercher('asa foetida') limit 1), 'asa-essai', '« asa foetida » trouve asa-fœtida (accents)');
select is((select slug from public.rechercher('corriandre') limit 1), 'herbe-essai', 'une faute légère est tolérée');
select is((select count(*)::int from public.rechercher('c')), 0, 'moins de 2 lettres : rien');
select is((select count(*)::int from public.rechercher(repeat('x', 5000))), 0, 'une saisie très longue est coupée, sans erreur');
select is((select count(*)::int from public.rechercher('cilantro', 'recette')), 0, 'le filtre par genre s’applique');

select is((select presents || '/' || total from public.avec_ce_que_jai(array['lentille-essai', 'persil-essai'])), '2/2',
  'avec ce que j’ai : le placard ne compte pas, un remplaçable compte comme présent');
select is((select remplaces -> 0 ->> 'par' from public.avec_ce_que_jai(array['lentille-essai', 'persil-essai'])), 'Persil',
  'le remplacement utilisé est dit');
select is((select presents || '/' || total from public.avec_ce_que_jai(array['lentille-essai'], false)), '1/3',
  'sans le placard de base, le sel manque aussi');
reset role;

select * from finish();
rollback;
