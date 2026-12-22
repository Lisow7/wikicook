-- Rattacher les signalements d'un visiteur anonyme à son nouveau compte (pgTAP, jalon 5).
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000f1', null, true),
  ('00000000-0000-0000-0000-0000000000f2', 'm@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000f3', 'p@exemple.test', false);
insert into public.profiles (id, pseudo, age_ok_le) values
  ('00000000-0000-0000-0000-0000000000f2', 'Membre', now()),
  ('00000000-0000-0000-0000-0000000000f3', 'Pirate', now());
create temp table j (jeton text);
grant all on j to authenticated;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f1","role":"authenticated","is_anonymous":true}', true);
select lives_ok($$select public.signaler('error', null, 'page', 'autre')$$, 'l’anonyme signale');
insert into j select public.preparer_rattachement();
select is(length((select jeton from j)), 64, 'il reçoit un jeton à usage unique');
select throws_ok($$select * from public.anon_claims$$, '42501', null, 'la table des jetons n’est pas lisible');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f3","role":"authenticated","is_anonymous":false}', true);
select is(public.rattacher_anonyme('faux'), 0, 'un faux jeton ne prend rien');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f2","role":"authenticated","is_anonymous":false}', true);
select is(public.rattacher_anonyme((select jeton from j)), 1, 'le compte reprend le signalement');
select is((select count(*)::int from public.reports), 1, 'il le voit dans ses signalements');
select is(public.rattacher_anonyme((select jeton from j)), 0, 'le jeton ne sert qu’une fois');
select is((select count(*)::int from public.mes_signalements()), 1, '« Ma participation » montre le signalement');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000f3","role":"authenticated","is_anonymous":false}', true);
select is((select count(*)::int from public.mes_signalements()), 0, 'personne d’autre ne le voit');

select * from finish();
rollback;
