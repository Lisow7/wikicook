-- Essais de code de connexion (pgTAP) : comptés par compte visé, sans rien dire de qui est inscrit.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-00000000000a', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-00000000000b', 'b@exemple.test', false);

set local role anon;
select lives_ok(
  $$select public.essayer_code('a@exemple.test') from generate_series(1, 10)$$,
  'dix essais passent, sans session'
);
select throws_ok(
  $$select public.essayer_code('a@exemple.test')$$, '54001', null, 'le onzième est refusé'
);
select throws_ok(
  $$select public.essayer_code(' A@Exemple.test ')$$, '54001', null, 'même compte, autre écriture'
);
select lives_ok($$select public.essayer_code('b@exemple.test')$$, 'un autre compte n’est pas touché');
select lives_ok(
  $$select public.essayer_code('inconnu@exemple.test') from generate_series(1, 50)$$,
  'une adresse sans compte répond comme une autre'
);
select throws_ok(
  $$select * from public.rate_counters$$, '42501', null, 'les compteurs ne se lisent pas'
);
reset role;

-- Le quart d'heure suivant : le compteur du jour continue.
update public.rate_counters set window_start = window_start - interval '1 hour'
 where action = 'connexion_quart';
update public.rate_counters set hits = 30
 where action = 'connexion_jour' and user_id = '00000000-0000-0000-0000-00000000000a';
set local role anon;
select throws_ok(
  $$select public.essayer_code('a@exemple.test')$$, '54001', null, 'trente essais par jour au plus'
);
reset role;
select is(
  (select count(*)::integer from public.rate_counters
    where user_id not in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')),
  0, 'rien n’est gardé pour une adresse sans compte'
);

select * from finish();
rollback;
