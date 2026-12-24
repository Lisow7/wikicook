-- « Publié sans relecture » (pgTAP, planche « À faire ») : ce qui y entre, et ce qui en sort.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a6', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c6', 'r@exemple.test', false);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a6', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000c6', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days');
insert into public.glossary_entries (slug, category, name, allergens_contains, allergens_may_contain, content, content_hash) values
  ('ghee', 'ingredients', 'ghee', '{lait}', '{}', '{}', repeat('1', 64)),
  ('huile-neutre', 'ingredients', 'huile neutre', '{}', '{arachides}', '{}', repeat('2', 64)),
  ('toor-dal', 'ingredients', 'toor dal', '{}', '{}', '{}', repeat('3', 64)),
  ('sel', 'ingredients', 'sel', '{}', '{}', '{}', repeat('4', 64))
on conflict (slug) do update set category = excluded.category,
  allergens_contains = excluded.allergens_contains, allergens_may_contain = excluded.allergens_may_contain;
insert into public.regions (id, position, name_fr, name_en) values ('essai6', 94, 'Essai', 'Test');

create temp table fx (nom text primary key, c jsonb);
insert into fx values ('v1', $j${
  "slug": "dal-direct", "langue": "fr", "titre": "Dal essai", "region": "essai6", "origine": ["Inde"],
  "type": "plat", "statut": "brouillon", "accroche": "Des lentilles.", "portions": 4,
  "preparation_min": 10, "cuisson_min": 40, "niveau": "facile", "prix": 1, "mots_cles": [],
  "ingredients": [{"groupe": "Tout", "liste": [
    {"id": "toor-dal", "nom": "toor dal", "quantite": 200, "unite": "g"},
    {"id": "ghee", "nom": "ghee", "quantite": 1, "unite": "c_soupe"},
    {"id": "sel", "nom": "sel", "quantite": 1, "unite": "c_cafe"}]}],
  "temps": [{"titre": "Cuire", "duree_min": 40, "etapes": [
    {"texte": "Cuire {toor-dal} dans le {ghee} avec le {sel}, cisellé.", "duree_min": 40}]}],
  "sources": [{"titre": "S", "auteur": "A", "url": "https://exemple.test", "niveau": "B", "consulte_le": "2026-12-01"}]
}$j$::jsonb);
grant select on fx to anon, authenticated;

insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-direct', 'essai6', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash, created_at)
  select r.id, 'import', fx.c, fx.c -> 'sources', repeat('a', 64), now() - interval '30 days'
    from public.recipes r, fx where r.slug = 'dal-direct';
update public.recipes r set current_version_id = (select id from public.recipe_versions v where v.recipe_id = r.id)
 where slug = 'dal-direct';

create function pg_temp.qui6(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
create function pg_temp.proposer6(p_chemin text[], p_valeur jsonb) returns uuid language sql as $$
  select p.proposal_id from public.recipes f
    join public.recipe_versions v on v.id = f.current_version_id,
    lateral public.proposer_modification(f.id, v.id, jsonb_set(v.content, p_chemin, p_valeur), v.sources, 'Essai de test') p
   where f.slug = 'dal-direct'
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set local role anon;
select throws_ok($$select * from public.publiees_sans_relecture()$$, '42501', null, 'un visiteur ne voit rien');
set local role authenticated;
select pg_temp.qui6('00000000-0000-0000-0000-0000000000a6');
select throws_ok($$select * from public.publiees_sans_relecture()$$, '42501', null, 'un membre ne voit rien');
create temp table p6 as select pg_temp.proposer6('{accroche}', '"Des lentilles fondantes."') as id;

select pg_temp.qui6('00000000-0000-0000-0000-0000000000c6');
create function pg_temp.liste6() returns setof uuid language sql as $$
  select id from public.publiees_sans_relecture() where slug = 'dal-direct'
$$;
select results_eq('select * from pg_temp.liste6()', 'select id from p6', 'la petite correction est là');
select ok((select actuelle and not a_moi and avant ->> 'accroche' = 'Des lentilles.' and apres ->> 'accroche' = 'Des lentilles fondantes.'
  from public.publiees_sans_relecture() where slug = 'dal-direct'), 'avec la différence, et elle est encore en ligne');

-- Une proposition relue n'y entre pas. L'horloge ne bouge pas dans une transaction : on vieillit.
reset role;
alter table public.recipe_versions disable trigger user;
update public.recipe_versions set created_at = now() - interval '2 days' where proposal_id = (select id from p6);
set local role authenticated;
select pg_temp.qui6('00000000-0000-0000-0000-0000000000a6');
create temp table q6 as select pg_temp.proposer6('{temps,0,etapes,0,duree_min}', '35') as id;
select pg_temp.qui6('00000000-0000-0000-0000-0000000000c6');
select lives_ok($$select public.decider_proposition((select id from q6), 'validated')$$, 'une cuisson est acceptée');
select results_eq('select * from pg_temp.liste6()', 'select id from p6', 'ce qui a été relu n’y est pas');
select ok((select not actuelle from public.publiees_sans_relecture() where slug = 'dal-direct'), 'la fiche a changé depuis la correction');

-- Restaurer la version d'avant la fait sortir.
savepoint avant_retour;
select lives_ok($$select public.restaurer_version((select version_avant from public.publiees_sans_relecture() where slug = 'dal-direct'), 'Retour')$$, 'la relectrice restaure');
select is_empty('select * from pg_temp.liste6()', 'une correction annulée sort de la liste');
rollback to avant_retour;

-- 7 jours, pas plus.
reset role;
update public.recipe_versions set created_at = now() - interval '8 days' where proposal_id = (select id from p6);
set local role authenticated;
select is_empty('select * from pg_temp.liste6()', 'après 7 jours, elle sort de la liste');

select * from finish();
rollback;
