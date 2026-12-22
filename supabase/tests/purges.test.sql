-- Purge de nuit (planche J6, D2) : durées de conservation (pgTAP, jalon 6).
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- Une fiche à signaler et à noter.
insert into public.regions (id, position, name_fr, name_en) values ('essai6', 95, 'Essai', 'Test');
insert into public.recipes (id, slug, region_id, servings, prep_min, cook_min, level, price)
values ('00000000-0000-0000-0000-00000000aa01', 'fiche-purge', 'essai6', 4, 10, 10, 'easy', 1);

insert into auth.users (id, email, is_anonymous, created_at, last_sign_in_at) values
  -- anonyme inactif depuis 40 jours, avec un signalement et une note
  ('00000000-0000-0000-0000-0000000000a1', null, true, now() - interval '40 days', now() - interval '40 days'),
  -- anonyme actif il y a 3 jours
  ('00000000-0000-0000-0000-0000000000a2', null, true, now() - interval '40 days', now() - interval '3 days'),
  -- connexion abandonnée avant la case 15 ans, il y a 2 jours
  ('00000000-0000-0000-0000-0000000000a3', 'abandon@exemple.test', false, now() - interval '2 days', now() - interval '2 days'),
  -- connexion commencée il y a 1 heure : on lui laisse le temps
  ('00000000-0000-0000-0000-0000000000a4', 'recent@exemple.test', false, now() - interval '1 hour', now() - interval '1 hour'),
  -- vrai compte, ancien
  ('00000000-0000-0000-0000-0000000000a5', 'membre@exemple.test', false, now() - interval '400 days', now() - interval '300 days');
insert into public.profiles (id, pseudo, age_ok_le) values ('00000000-0000-0000-0000-0000000000a5', 'Membre', now());

-- Anonyme inactif, mais une session rafraîchie hier : il reste.
insert into auth.users (id, email, is_anonymous, created_at, last_sign_in_at) values
  ('00000000-0000-0000-0000-0000000000a6', null, true, now() - interval '60 days', now() - interval '60 days');
insert into auth.sessions (id, user_id, created_at, updated_at, refreshed_at)
values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a6', now() - interval '60 days', now() - interval '1 day', now() - interval '1 day');

insert into public.reports (kind, recipe_id, target, error_type, user_id)
values ('error', '00000000-0000-0000-0000-00000000aa01', 'page', 'autre', '00000000-0000-0000-0000-0000000000a1');
insert into public.ratings (recipe_id, user_id, stars)
values ('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000a1', 4);
-- Signalement illicite décidé il y a 13 mois, un autre il y a 1 mois.
insert into public.reports (kind, recipe_id, target, illegal_type, reporter_name, reporter_email, good_faith,
                            user_id, status, decided_at)
values ('illegal', null, 'page', 'copie', 'Camille', 'camille@exemple.test', true,
        '00000000-0000-0000-0000-0000000000a5', 'refused', now() - interval '13 months'),
       ('illegal', null, 'page', 'copie', 'Sam', 'sam@exemple.test', true,
        '00000000-0000-0000-0000-0000000000a5', 'refused', now() - interval '1 month');
insert into public.rate_counters (user_id, action, window_start)
values ('00000000-0000-0000-0000-0000000000a5', 'noter', now() - interval '3 days'),
       ('00000000-0000-0000-0000-0000000000a5', 'signaler', now());

create temp table bilan as select public.purger_donnees() as b;

select is((select (b ->> 'anonymes')::int from bilan), 1, 'une session sans compte inactive est effacée');
select ok(not exists (select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000a1'), 'l’anonyme de 40 jours est parti');
select ok(exists (select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000a2'), 'l’anonyme actif reste');
select ok(exists (select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000a6'), 'une session rafraîchie hier compte comme activité');
select is((select (b ->> 'abandons')::int from bilan), 1, 'une connexion abandonnée est effacée');
select ok(exists (select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000a4'), 'une connexion d’il y a 1 heure reste');
select ok(exists (select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000a5'), 'un vrai compte n’est jamais touché');
select is((select count(*)::int from public.reports where kind = 'error' and user_id is null), 1, 'le signalement reste, sans personne');
select is((select tracking_code from public.reports where kind = 'error'), '#0000-0000', 'son code de suivi est gardé');
select is((select count(*)::int from public.ratings where user_id is null), 1, 'la note reste, sans personne');
select is((select reporter_email from public.reports where reporter_name is null and kind = 'illegal' and contact_purged_at is not null), null, 'le contact d’un illicite décidé il y a 13 mois est effacé');
select is((select reporter_email from public.reports where kind = 'illegal' and contact_purged_at is null), 'sam@exemple.test', 'celui d’il y a 1 mois est gardé');
select is((select count(*)::int from public.rate_counters), 1, 'les vieux compteurs sont effacés');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a5","role":"authenticated"}', true);
select throws_ok($$select public.purger_donnees()$$, '42501', null, 'personne ne lance la purge depuis le site');

select * from finish();
rollback;
