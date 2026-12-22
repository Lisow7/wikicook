-- Défense en profondeur (pgTAP) : ce qu'un compte ne peut pas faire, même en appelant l'API directement.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-00000000000a', 'a@exemple.test', false);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","is_anonymous":false}', true);

select throws_ok(
  $$insert into public.profiles (id, pseudo, age_ok_le, created_at) values ('00000000-0000-0000-0000-00000000000a', 'A', now(), '2020-01-01')$$,
  '42501', null, 'la date de création du compte ne se choisit pas'
);
select throws_ok(
  $$insert into public.profiles (id, pseudo, age_ok_le, regles_ok_le) values ('00000000-0000-0000-0000-00000000000a', 'A', now(), now())$$,
  '42501', null, 'les règles s’acceptent par accepter_regles, pas à la création'
);
select lives_ok(
  $$insert into public.profiles (id, pseudo, langue, age_ok_le) values ('00000000-0000-0000-0000-00000000000a', 'A', 'fr', now()) on conflict (id) do nothing$$,
  'un membre crée son profil, comme le fait le site'
);

select lives_ok(
  $$insert into public.user_items (cle, v, t) select 'favori:x/' || g, '1', 1 from generate_series(1, 2000) g$$,
  '2 000 éléments sont acceptés'
);
select throws_ok(
  $$insert into public.user_items (cle, v, t) values ('favori:x/trop', '1', 1)$$,
  '54000', null, 'un élément de plus est refusé'
);
select lives_ok($$delete from public.user_items$$, 'on vide son carnet');
select throws_ok(
  $$insert into public.user_items (cle, v, t)
    select 'libre:' || g, to_jsonb((select string_agg(md5(g || '-' || n), '') from generate_series(1, 600) n)), 1
      from generate_series(1, 150) g$$,
  '54000', null, 'plus de 2 Mo sont refusés'
);
select lives_ok(
  $$insert into public.user_items (cle, v, t)
    select 'libre:' || g, to_jsonb((select string_agg(md5(g || '-' || n), '') from generate_series(1, 600) n)), 1
      from generate_series(1, 50) g$$,
  'un gros carnet de moins de 2 Mo est accepté'
);

select throws_ok(
  $$select author_id from public.recipe_versions$$, '42501', null, 'l’auteur d’une version n’est pas lisible par un membre'
);
reset role;
set local role anon;
select throws_ok(
  $$select author_id from public.recipe_versions$$, '42501', null, 'ni par un visiteur'
);
select lives_ok($$select * from public.fiches_publiees()$$, 'un visiteur lit toujours les fiches');
reset role;

select * from finish();
rollback;
