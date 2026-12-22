-- Espace relecteur (pgTAP, jalon 5, planche D) : qui lit la file, et ce qu'elle contient.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a2', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c2', 'r@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000d2', 'z@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000e2', null, true);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a2', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000c2', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000d2', 'Lisow', 'admin', now(), now(), now() - interval '30 days');
insert into public.regions (id, position, name_fr, name_en) values ('essai2', 98, 'Essai', 'Test');
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-relu', 'essai2', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select id, 'import', '{"titre": "Dal relu"}', '[]', repeat('b', 64) from public.recipes where slug = 'dal-relu';
update public.recipes r set current_version_id = v.id from public.recipe_versions v where v.recipe_id = r.id;
insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources, categories, urgency)
  select r.id, r.current_version_id, '00000000-0000-0000-0000-0000000000a2', 'Moins de sel.',
         '{"titre": "Dal relu", "x": 2}', '[]', '{dosage}', 2
    from public.recipes r where slug = 'dal-relu';
insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources, categories, urgency)
  select r.id, r.current_version_id, '00000000-0000-0000-0000-0000000000a2', 'Allergène.',
         '{"titre": "Dal relu", "x": 3}', '[]', '{securite}', 1
    from public.recipes r where slug = 'dal-relu';
insert into public.reports (kind, recipe_id, target, error_type, written, user_id, warning)
  select 'error', id, 'ingredients', 'allergene', 'du lait', '00000000-0000-0000-0000-0000000000e2', true
    from public.recipes where slug = 'dal-relu';
insert into public.reports (kind, recipe_id, target, illegal_type, explanation, reporter_name, reporter_email, good_faith, user_id)
  select 'illegal', id, 'photo', 'copie', 'Ma photo.', 'Jo Dupont', 'jo@exemple.test', true, '00000000-0000-0000-0000-0000000000e2'
    from public.recipes where slug = 'dal-relu';

create function pg_temp.qui(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set local role anon;
select is((select slug from public.fiches_en_alerte() where region = 'essai2'), 'dal-relu',
  'le public voit qu’une fiche a un allergène en vérification');
select is((select count(*)::integer from public.fiches_en_alerte() where region = 'essai2'), 1,
  'une seule fois par fiche');
select throws_ok($$select * from public.file_relecture()$$, '42501', null, 'le public ne lit pas la file');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a2');
select throws_ok($$select * from public.file_relecture()$$, '42501', null, 'un membre ne lit pas la file');
select throws_ok($$select * from public.signalements_relecture()$$, '42501', null, 'ni les signalements');
select throws_ok($$select * from public.bilan_relecture()$$, '42501', null, 'ni le bilan');

select pg_temp.qui('00000000-0000-0000-0000-0000000000c2');
select is((select count(*)::integer from public.file_relecture()), 2, 'le relecteur voit les 2 propositions');
select is((select motif from public.file_relecture() limit 1), 'Allergène.', 'la plus urgente d’abord');
select is((select auteur || ' ' || auteur_n from public.file_relecture() limit 1), 'Camille 2',
  'auteur et rang de sa proposition');
select ok((select bool_and(a_jour and not a_moi) from public.file_relecture()), 'à jour, pas les siennes');
select is((select count(*)::integer from public.signalements_relecture()), 1,
  'le relecteur ne voit pas l’illicite');
select is((select row(validees, demandes, refusees)::text from public.bilan_relecture()), '(0,0,0)',
  'bilan vide au départ');

select pg_temp.qui('00000000-0000-0000-0000-0000000000d2');
select is((select count(*)::integer from public.signalements_relecture()), 2, 'l’admin voit aussi l’illicite');
select is((select nom || ' ' || email from public.signalements_relecture() where genre = 'illegal'),
  'Jo Dupont jo@exemple.test', 'avec le nom et l’e-mail (admin seulement)');

select * from finish();
rollback;
