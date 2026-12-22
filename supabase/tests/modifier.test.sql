-- Aperçu de ce qui sera relu (pgTAP, jalon 5, planche C3-C4).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000e1', null, true),
  ('00000000-0000-0000-0000-0000000000e2', 'm@exemple.test', false);
insert into public.profiles (id, pseudo, age_ok_le) values
  ('00000000-0000-0000-0000-0000000000e2', 'Membre', now());

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated","is_anonymous":true}', true);
select throws_ok($$select * from public.apercu_modification(gen_random_uuid(), '{}')$$, '42501', null,
  'un compte anonyme ne peut pas modifier');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated","is_anonymous":false}', true);
select throws_ok($$select * from public.apercu_modification(gen_random_uuid(), '{}')$$, 'P0002', null,
  'fiche inconnue');

reset role;
set local role anon;
select throws_ok($$select * from public.apercu_modification(gen_random_uuid(), '{}')$$, '42501', null,
  'pas d’aperçu sans session');

select * from finish();
rollback;
