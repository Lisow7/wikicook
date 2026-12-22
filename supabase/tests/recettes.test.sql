-- Règles d'accès des recettes (pgTAP) : lecture publique, aucune écriture hors import.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.regions'::regclass, 'public.recipes'::regclass, 'public.recipe_versions'::regclass)),
  'RLS activée sur les trois tables'
);

insert into public.regions (id, position) values ('essai', 99);
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('fiche-essai', 'essai', 2, 5, 10, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select id, 'essai', '{}'::jsonb, '[]'::jsonb, repeat('a', 64) from public.recipes where slug = 'fiche-essai';

set local role anon;
select is((select count(*)::int from public.recipes where slug = 'fiche-essai'), 1, 'un visiteur lit les recettes');
select is((select count(*)::int from public.recipe_versions v join public.recipes r on r.id = v.recipe_id where r.slug = 'fiche-essai'), 1, 'un visiteur lit l’historique');
select throws_ok($$insert into public.regions (id, position) values ('pirate', 98)$$, '42501', null, 'un visiteur ne crée pas de région');
select throws_ok($$update public.recipes set status = 'verified' where slug = 'fiche-essai'$$, '42501', null, 'un visiteur ne change pas un statut');
select throws_ok($$delete from public.recipe_versions$$, '42501', null, 'un visiteur n’efface pas l’historique');

set local role authenticated;
select throws_ok($$update public.recipes set status = 'verified' where slug = 'fiche-essai'$$, '42501', null, 'un membre ne change pas un statut');
select throws_ok($$insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash) select id, 'x', '{}', '[]', repeat('b', 64) from public.recipes$$, '42501', null, 'un membre n’ajoute pas de version');
reset role;

select throws_ok(
  $$insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price) values ('Mauvais Slug', 'essai', 2, 5, 10, 'easy', 1)$$,
  '23514', null, 'une adresse mal formée est refusée'
);

select * from finish();
rollback;
