-- Mon compte (pgTAP) : noms réservés, chiffres, export complet, suppression propre.
begin;
create extension if not exists pgtap with schema extensions;
select plan(33);

-- 1. Noms réservés.
select ok(public.nom_reserve(n), 'réservé : ' || n)
  from unnest(array['WikiCook', 'Équipe Wiki Cook', 'W1kiC00k', 'ADMIN', 'admin 1', 'Modération',
                    'Le modérateur', 'ÉQUIPE', 'Ancien membre', 'WikiСook']) as n;
select ok(not public.nom_reserve(n), 'libre : ' || n)
  from unnest(array['Camille', 'Moderato', 'L’équipe du dimanche', '林さん', 'Modeste', '']) as n;

insert into public.regions (id, position, name_fr, name_en) values ('essai8', 97, 'Essai', 'Test');
insert into public.recipes (id, slug, region_id, servings, prep_min, cook_min, level, price)
values ('00000000-0000-0000-0000-00000000cc01', 'fiche-compte', 'essai8', 4, 10, 10, 'easy', 1);
insert into public.recipe_versions (id, recipe_id, reason, content, sources, content_hash)
values ('00000000-0000-0000-0000-00000000cc11', '00000000-0000-0000-0000-00000000cc01', 'Import', '{"titre":"Essai"}', '[]', repeat('c', 64)),
       ('00000000-0000-0000-0000-00000000cc12', '00000000-0000-0000-0000-00000000cc01', 'Sel', '{"titre":"Essai"}', '[]', repeat('d', 64));

-- Aucun autre administrateur ne doit exister pendant ce test.
update public.profiles set role = 'member' where role = 'admin';
insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000d1', 'camille@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000d2', 'admin@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000d3', 'autre@exemple.test', false);
insert into public.profiles (id, pseudo, age_ok_le, role) values
  ('00000000-0000-0000-0000-0000000000d1', 'Camille', now(), 'member'),
  ('00000000-0000-0000-0000-0000000000d2', 'Admin WikiCook', now(), 'admin'),
  ('00000000-0000-0000-0000-0000000000d3', 'Sam', now(), 'member');
insert into public.user_items (user_id, cle, v, t) values
  ('00000000-0000-0000-0000-0000000000d1', 'favori:essai8/fiche-compte', '{"titre":"Essai"}', 1),
  ('00000000-0000-0000-0000-0000000000d1', 'favori:essai8/retiree', null, 2),
  ('00000000-0000-0000-0000-0000000000d1', 'collection:x', '{"nom":"Soir","fiches":[]}', 3);
insert into public.proposals (id, recipe_id, base_version_id, author_id, reason, content, sources, status, version_id)
select id::uuid, '00000000-0000-0000-0000-00000000cc01', '00000000-0000-0000-0000-00000000cc11',
       '00000000-0000-0000-0000-0000000000d1', 'Plus de sel', '{"titre":"Essai"}', '[]', statut, version::uuid
  from (values ('00000000-0000-0000-0000-00000000cc21', 'published', '00000000-0000-0000-0000-00000000cc12'),
               ('00000000-0000-0000-0000-00000000cc22', 'pending', null),
               ('00000000-0000-0000-0000-00000000cc23', 'asked', null),
               ('00000000-0000-0000-0000-00000000cc24', 'refused', null)) as x (id, statut, version);
insert into public.reviews (proposal_id, reviewer_id, decision, reason)
values ('00000000-0000-0000-0000-00000000cc23', '00000000-0000-0000-0000-0000000000d2', 'asked', 'Quelle source ?');
insert into public.reports (kind, recipe_id, target, error_type, user_id)
values ('error', '00000000-0000-0000-0000-00000000cc01', 'page', 'autre', '00000000-0000-0000-0000-0000000000d1');
insert into public.ratings (recipe_id, user_id, stars)
values ('00000000-0000-0000-0000-00000000cc01', '00000000-0000-0000-0000-0000000000d1', 5);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated","is_anonymous":false}', true);

select throws_ok($$update public.profiles set pseudo = 'Équipe WikiCook'$$, '23514', null, 'un membre ne prend pas un nom réservé');
select lives_ok($$update public.profiles set pseudo = 'Camille B.'$$, 'un membre change son nom');
select is(
  public.resume_compte(),
  '{"favoris":1,"collections":1,"cuisines":0,"publiees":1,"attente":2,"signalements":1,"notes":1,"seul_admin":false}'::jsonb,
  'les chiffres du compte, sans les favoris retirés'
);
select is(public.mes_donnees() #>> '{profil,pseudo}', 'Camille B.', 'l’export porte le profil');
select is(
  (select jsonb_object_agg(k, jsonb_array_length(public.mes_donnees() -> k))
     from unnest(array['carnet', 'modifications', 'signalements', 'notes']) as k),
  '{"carnet":3,"modifications":4,"signalements":1,"notes":1}'::jsonb,
  'l’export porte le carnet, les modifications, les signalements et les notes'
);
select ok(public.mes_donnees()::text not like '%jeton%', 'l’export ne contient aucun jeton');
select throws_ok($$select public.effacer_compte('00000000-0000-0000-0000-0000000000d3', 'x')$$, '42501', null, 'personne n’efface le compte d’un autre');
select throws_ok($$select public.limiter_compte('autre')$$, '22023', null, 'une limite inconnue est refusée');
select throws_ok(
  $$select public.limiter_compte('adresse') from generate_series(1, 6)$$, '54001', null, 'cinq changements d’adresse par heure'
);

select public.supprimer_mon_compte();
reset role;
select is(
  (select count(*)::int from auth.users where id = '00000000-0000-0000-0000-0000000000d1'), 0, 'le compte est effacé');
select is(
  (select string_agg(status, ',') from public.proposals where recipe_id = '00000000-0000-0000-0000-00000000cc01'),
  'published', 'seule la modification publiée reste');
select is((select author_id from public.proposals where id = '00000000-0000-0000-0000-00000000cc21'), null, 'elle n’a plus d’auteur');
select is(
  (select tracking_code from public.reports where recipe_id = '00000000-0000-0000-0000-00000000cc01'),
  '#0000-0000', 'le signalement garde son code de suivi');

-- 2. Le seul administrateur ne part pas ; dès qu'il y en a deux, il peut.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d2","role":"authenticated","is_anonymous":false}', true);
select throws_ok($$select public.supprimer_mon_compte()$$, '55000', null, 'le seul administrateur ne se supprime pas');
select public.definir_role('00000000-0000-0000-0000-0000000000d3', 'admin');
select is(public.resume_compte() ->> 'seul_admin', 'false', 'avec un second administrateur, il n’est plus seul');
select lives_ok($$select public.supprimer_mon_compte()$$, 'il peut alors partir');
reset role;

set local role anon;
select throws_ok($$select public.mes_donnees()$$, '42501', null, 'un visiteur n’exporte rien');

select * from finish();
rollback;
