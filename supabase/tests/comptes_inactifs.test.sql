-- Comptes inactifs (pgTAP) : prévenus une fois, effacés 30 jours plus tard, jamais sans e-mail.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email, is_anonymous, created_at, last_sign_in_at) values
  -- e1 : 3 ans sans visite ; e2 : pareil, mais relecteur ; e3 : connecté il y a 3 ans, vu hier ;
  -- e4 : dans 20 jours, 2 ans ; e5 : prévenu il y a 40 jours, puis revenu.
  ('00000000-0000-0000-0000-0000000000e1', 'e1@exemple.test', false, now() - interval '4 years', now() - interval '3 years'),
  ('00000000-0000-0000-0000-0000000000e2', 'e2@exemple.test', false, now() - interval '4 years', now() - interval '3 years'),
  ('00000000-0000-0000-0000-0000000000e3', 'e3@exemple.test', false, now() - interval '4 years', now() - interval '3 years'),
  ('00000000-0000-0000-0000-0000000000e4', 'e4@exemple.test', false, now() - interval '4 years', now() - interval '710 days'),
  ('00000000-0000-0000-0000-0000000000e5', 'e5@exemple.test', false, now() - interval '4 years', now() - interval '3 years');
insert into public.profiles (id, pseudo, age_ok_le, role, langue, vu_le, inactif_averti_le) values
  ('00000000-0000-0000-0000-0000000000e1', 'E1', now(), 'member', 'en', current_date - 1095, null),
  ('00000000-0000-0000-0000-0000000000e2', 'E2', now(), 'reviewer', 'fr', current_date - 1095, null),
  ('00000000-0000-0000-0000-0000000000e3', 'E3', now(), 'member', 'fr', current_date - 1, null),
  ('00000000-0000-0000-0000-0000000000e4', 'E4', now(), 'member', 'fr', current_date - 710, null),
  ('00000000-0000-0000-0000-0000000000e5', 'E5', now(), 'member', 'fr', current_date - 2, now() - interval '40 days');

-- 1. La clé.
delete from public.task_keys;
set local role anon;
select is_empty($$select * from public.inactifs_a_prevenir('une-cle-d-essai-longue')$$, 'sans clé posée en base, rien ne sort');
select throws_ok($$select public.inactif_prevenu('une-cle-d-essai-longue', '00000000-0000-0000-0000-0000000000e1')$$, '42501', null, 'et rien ne se note');
reset role;
select throws_ok($$select public.definir_cle_taches('courte')$$, '22023', null, 'une clé courte est refusée');
select public.definir_cle_taches('une-cle-d-essai-longue');
set local role anon;
select throws_ok($$select * from public.inactifs_a_prevenir('une-autre-cle-longue')$$, '42501', null, 'une mauvaise clé est refusée');
select throws_ok($$select public.inactif_prevenu(null, '00000000-0000-0000-0000-0000000000e1')$$, '42501', null, 'une clé vide aussi');
select throws_ok($$select public.definir_cle_taches('une-cle-d-essai-longue')$$, '42501', null, 'personne ne change la clé depuis le site');
select throws_ok($$select * from public.task_keys$$, '42501', null, 'l’empreinte ne se lit pas');

-- 2. Qui prévenir.
select is(
  (select string_agg(email || ' ' || langue, ', ' order by email) from public.inactifs_a_prevenir('une-cle-d-essai-longue')),
  'e1@exemple.test en, e4@exemple.test fr', 'les membres à 2 ans sans visite, pas les relecteurs ni les revenus');
select is(
  (select avant_le from public.inactifs_a_prevenir('une-cle-d-essai-longue') where email like 'e1%'),
  (now() + interval '30 days')::date, 'il reste toujours 30 jours');
select public.inactif_prevenu('une-cle-d-essai-longue', '00000000-0000-0000-0000-0000000000e1');
select is(
  (select count(*)::int from public.inactifs_a_prevenir('une-cle-d-essai-longue')), 1, 'un compte prévenu ne l’est pas deux fois');
reset role;

-- 3. La purge.
select is((public.purger_donnees() ->> 'inactifs')::int, 0, 'prévenu aujourd’hui : rien n’est effacé');
select is((public.purger_donnees(now() + interval '31 days') ->> 'inactifs')::int, 1, '31 jours plus tard, le compte est effacé');
select ok(not exists (select 1 from auth.users where email = 'e1@exemple.test'), 'c’est bien celui qui n’est pas revenu');
select ok(exists (select 1 from auth.users where email = 'e4@exemple.test'), 'sans e-mail envoyé, un compte reste');
select ok(exists (select 1 from auth.users where email = 'e5@exemple.test'), 'revenu après l’e-mail, un compte reste');

-- 4. La visite du jour.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e4","role":"authenticated","is_anonymous":false}', true);
select public.noter_visite();
select is((select vu_le from public.profiles), current_date, 'une visite est notée au jour près');
select throws_ok($$update public.profiles set vu_le = current_date$$, '42501', null, 'la date ne se change pas à la main');

select * from finish();
rollback;
