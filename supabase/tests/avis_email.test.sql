-- E-mails « signalement corrigé » et « réponse à mes modifications » (pgTAP, jalon 6, planche A6-A7) :
-- désactivés par défaut, l'adresse ne sort que pour le relecteur qui vient de décider, désinscription
-- en un clic par jeton.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a6', 'camille@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c6', 'relecteur@exemple.test', false);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a6', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000c6', 'Relecteur', 'reviewer', now(), now(), now() - interval '30 days');
insert into public.regions (id, position, name_fr, name_en) values ('essai6', 96, 'Essai', 'Test');
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-avis', 'essai6', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select id, 'import', '{"titre": "Dal avis"}', '[]', repeat('c', 64) from public.recipes where slug = 'dal-avis';
update public.recipes r set current_version_id = v.id from public.recipe_versions v where v.recipe_id = r.id;
insert into public.reports (id, kind, recipe_id, target, error_type, written, user_id)
  select '66666666-6666-4666-8666-666666666661', 'error', id, 'temps', 'temps', '40 min',
         '00000000-0000-0000-0000-0000000000a6'
    from public.recipes where slug = 'dal-avis';
insert into public.proposals (id, recipe_id, base_version_id, author_id, reason, content, sources)
  select '66666666-6666-4666-8666-666666666662', r.id, r.current_version_id,
         '00000000-0000-0000-0000-0000000000a6', 'Moins de sel.', '{"titre": "Dal avis", "x": 1}', '[]'
    from public.recipes r where slug = 'dal-avis';

create function pg_temp.qui(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

select is(
  (select row(avis_signalement, avis_modifications)::text from public.profiles
    where id = '00000000-0000-0000-0000-0000000000a6'),
  '(f,f)', 'désactivés par défaut');

set local role anon;
select throws_ok($$select * from public.avis_signalement('66666666-6666-4666-8666-666666666661')$$,
  '42501', null, 'le public ne lit aucune adresse');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a6');
select lives_ok($$update public.profiles set avis_signalement = true, avis_modifications = true$$,
  'chacun active ses e-mails');
select throws_ok($$update public.profiles set avis_jeton = gen_random_uuid()$$, '42501', null,
  'le jeton ne se change pas depuis l’API');
select is((select count(*)::integer from public.avis_signalement('66666666-6666-4666-8666-666666666661')), 0,
  'un membre ne lit pas l’adresse');

-- Le relecteur corrige le signalement : l'adresse sort, une fois la décision prise.
select pg_temp.qui('00000000-0000-0000-0000-0000000000c6');
select is((select count(*)::integer from public.avis_signalement('66666666-6666-4666-8666-666666666661')), 0,
  'rien avant la décision');
select public.traiter_signalement('66666666-6666-4666-8666-666666666661', 'fixed', 'Bien vu, 40 min.');
select is(
  (select email || ' ' || code || ' ' || titre || ' ' || reponse
     from public.avis_signalement('66666666-6666-4666-8666-666666666661')),
  'camille@exemple.test #0000-0000 Dal avis Bien vu, 40 min.',
  'adresse, code, fiche et réponse pour l’e-mail');

-- La proposition : refus motivé.
select public.decider_proposition('66666666-6666-4666-8666-666666666662', 'refused', 'Le sel est dosé ainsi.');
select is(
  (select decision || ' ' || motif from public.avis_proposition('66666666-6666-4666-8666-666666666662')),
  'refused Le sel est dosé ainsi.', 'décision et motif pour l’e-mail');

-- Plus de 5 minutes après : plus rien.
reset role;
update public.reports set decided_at = now() - interval '6 minutes'
 where id = '66666666-6666-4666-8666-666666666661';
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000c6');
select is((select count(*)::integer from public.avis_signalement('66666666-6666-4666-8666-666666666661')), 0,
  'pas d’adresse pour une vieille décision');

-- Désinscription en un clic, sans connexion.
reset role;
create temp table jeton as select avis_jeton as j from public.profiles where id = '00000000-0000-0000-0000-0000000000a6';
grant select on jeton to anon;
set local role anon;
select is(public.se_desabonner((select j from jeton), 'modifications'), true, 'le lien de l’e-mail marche');
select is(public.se_desabonner(gen_random_uuid(), 'tout'), false, 'un faux jeton ne fait rien');
select throws_ok($$select public.se_desabonner(gen_random_uuid(), 'autre')$$, '22023', null, 'type inconnu refusé');
reset role;
select is(
  (select row(avis_signalement, avis_modifications)::text from public.profiles
    where id = '00000000-0000-0000-0000-0000000000a6'),
  '(t,f)', 'seul l’e-mail choisi est coupé');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000c6');
select is((select count(*)::integer from public.avis_proposition('66666666-6666-4666-8666-666666666662')), 0,
  'plus d’e-mail de réponse une fois désinscrit');
reset role;
set local role anon;
select is(public.se_desabonner((select j from jeton), 'tout'), true, 'tout couper');
reset role;
select is(
  (select row(avis_signalement, avis_modifications)::text from public.profiles
    where id = '00000000-0000-0000-0000-0000000000a6'),
  '(f,f)', 'plus aucun e-mail');

select * from finish();
rollback;
