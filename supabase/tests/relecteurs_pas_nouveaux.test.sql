-- Les relecteurs et l'admin ne sont jamais des « comptes de moins de 7 jours » (pgTAP, jalon 5).
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

select ok(public.compte_recent(now(), 'member'), 'un membre inscrit aujourd’hui est récent');
select ok(not public.compte_recent(now() - interval '8 days', 'member'), 'un membre de 8 jours ne l’est plus');
select ok(not public.compte_recent(now(), 'admin'), 'l’admin n’est jamais récent');
select ok(not public.compte_recent(now(), 'reviewer'), 'un relecteur n’est jamais récent');

set local role authenticated;
select throws_ok($$select public.compte_recent(now(), 'member')$$, '42501', null,
  'pas d’appel direct depuis l’API');

select * from finish();
rollback;
