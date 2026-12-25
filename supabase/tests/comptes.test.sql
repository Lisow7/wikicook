-- Comptes et carnet (pgTAP) : chacun ne voit et n'écrit que son carnet ; fusion « le plus récent l'emporte ».
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-00000000000a', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-00000000000b', 'b@exemple.test', false),
  ('00000000-0000-0000-0000-00000000000c', null, true);

select ok(
  (select bool_and(relrowsecurity) from pg_class
   where oid in ('public.profiles'::regclass, 'public.user_items'::regclass)),
  'RLS activée sur profils et carnets'
);

-- Visiteur sans compte : rien.
set local role anon;
select throws_ok($$select * from public.user_items$$, '42501', null, 'un visiteur ne lit aucun carnet');
select throws_ok($$select public.fusionner_carnet('{}'::jsonb)$$, '42501', null, 'un visiteur ne synchronise rien');
reset role;

-- A se connecte.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","is_anonymous":false}', true);

select throws_ok(
  $$insert into public.profiles (id, pseudo, role, age_ok_le) values ('00000000-0000-0000-0000-00000000000a', 'A', 'admin', now())$$,
  '42501', null, 'personne ne se donne le rôle admin'
);
select lives_ok(
  $$insert into public.profiles (id, pseudo, age_ok_le) values ('00000000-0000-0000-0000-00000000000a', 'Camille', now())$$,
  'un membre crée son profil'
);
select throws_ok(
  $$insert into public.profiles (id, pseudo, age_ok_le) values ('00000000-0000-0000-0000-00000000000b', 'Pirate', now())$$,
  '42501', null, 'pas de profil pour quelqu’un d’autre'
);
select throws_ok($$update public.profiles set role = 'admin'$$, '42501', null, 'le rôle ne se modifie pas');

select is(
  (select count(*)::int from public.fusionner_carnet('{"favori:asie-du-sud/dal-tadka":{"v":{"titre":"Dal tadka"},"t":10},"libre:x":{"v":{"nom":"Pain"},"t":5}}'::jsonb)),
  2, 'la première synchronisation garde tout'
);
select is(
  (select v from public.fusionner_carnet('{"favori:asie-du-sud/dal-tadka":{"v":null,"t":7}}'::jsonb) where cle = 'favori:asie-du-sud/dal-tadka'),
  '{"titre":"Dal tadka"}'::jsonb, 'une modification plus ancienne ne gagne pas'
);
select is(
  (select v from public.fusionner_carnet('{"favori:asie-du-sud/dal-tadka":{"v":null,"t":12}}'::jsonb) where cle = 'favori:asie-du-sud/dal-tadka'),
  null, 'une suppression plus récente l’emporte'
);
select throws_ok(
  $$select public.fusionner_carnet('{"nimporte:x":{"v":1,"t":1}}'::jsonb)$$,
  '23514', null, 'une clé inconnue est refusée'
);
select is(
  (select v from public.fusionner_carnet('{"semaine:moi":{"v":{"soirs":[]},"t":3}}'::jsonb) where cle = 'semaine:moi'),
  '{"soirs":[]}'::jsonb, 'la semaine se garde avec le carnet'
);
select throws_ok($$select public.fusionner_carnet('[]'::jsonb)$$, '22023', null, 'un carnet doit être un objet');

-- B ne voit rien de A.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated","is_anonymous":false}', true);
select throws_ok(
  $$select public.fusionner_carnet('{"libre:x":{"v":{"nom":"Pain"},"t":5}}'::jsonb)$$,
  '42501', null, 'sans la case 15 ans (pas de profil), rien n’est gardé sur le compte'
);
select is((select count(*)::int from public.user_items), 0, 'B ne lit pas le carnet de A');
select is((select count(*)::int from public.profiles), 0, 'B ne lit pas le profil de A');

-- Un compte anonyme (jalon 5) n'a pas de carnet synchronisé.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated","is_anonymous":true}', true);
select throws_ok(
  $$select public.fusionner_carnet('{"libre:x":{"v":{"nom":"Pain"},"t":5}}'::jsonb)$$,
  '42501', null, 'un compte anonyme ne synchronise pas'
);

-- A supprime son compte : profil et carnet partent avec lui.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","is_anonymous":false}', true);
select public.supprimer_mon_compte();
reset role;
select is(
  (select count(*)::int from public.user_items where user_id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*)::int from public.profiles where id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*)::int from auth.users where id = '00000000-0000-0000-0000-00000000000a'),
  0, 'la suppression du compte efface profil et carnet'
);

select * from finish();
rollback;
