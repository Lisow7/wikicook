-- « Je veux cette recette » et l'ardoise (pgTAP) : visible après accord, une voix par personne.
begin;
create extension if not exists pgtap with schema extensions;
select plan(44);

-- Sans les demandes d'essai de seed.sql.
delete from public.recipe_requests;

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000d1', null, true),
  ('00000000-0000-0000-0000-0000000000d2', null, true),
  ('00000000-0000-0000-0000-0000000000d3', 'membre-ardoise@exemple.fr', false),
  ('00000000-0000-0000-0000-0000000000d4', 'relecteur-ardoise@exemple.fr', false);
insert into public.profiles (id, pseudo, age_ok_le, role) values
  ('00000000-0000-0000-0000-0000000000d3', 'membre_ardoise', now(), 'member'),
  ('00000000-0000-0000-0000-0000000000d4', 'relecteur_ardoise', now(), 'reviewer');
insert into public.regions (id, position, name_fr, name_en) values ('essai5', 95, 'Essai', 'Test');
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('plat-ardoise', 'essai5', 4, 10, 40, 'easy', 1);

create function pg_temp.qui(p uuid, p_anonyme boolean default true) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', p_anonyme)::text, true);
$$;
-- Lecture directe, sans les droits du visiteur : pour vérifier ce qui est écrit.
create function pg_temp.demande(p text) returns uuid language sql security definer as $$
  select id from public.recipe_requests where name_key = public.normaliser(p) order by created_at desc limit 1 $$;
create function pg_temp.statut(p text) returns text language sql security definer as $$
  select status from public.recipe_requests where id = pg_temp.demande(p) $$;
create function pg_temp.voix(p text) returns integer language sql security definer as $$
  select public.voix_de(pg_temp.demande(p)) $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

create temp table j (jeton text);
grant all on j to authenticated;

-- Demander ----------------------------------------------------------------------------------------
set local role anon;
select throws_ok($$select public.demander_recette('Bobun')$$, '42501', null, 'sans session, pas de demande');
select throws_ok($$select * from public.recipe_requests$$, '42501', null, 'la table ne se lit pas');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select results_eq($$select statut, nouvelle from public.demander_recette('  Phở   bò ', 'Viêt Nam')$$,
  $$values ('pending', true)$$, 'une session anonyme demande');
select is(pg_temp.voix('pho bo'), 1, 'demander, c''est voter');
select is((select count(*)::integer from public.ardoise()), 0, 'rien à l''ardoise avant l''accord');
select is((select nom from public.mes_demandes()), 'Phở bò', 'la personne voit sa demande, espaces rangés');
select throws_ok($$select public.voter_demande(pg_temp.demande('pho bo'), true)$$, 'P0002', null,
  'pas de voix pour une demande pas encore affichée');
select throws_ok($$select * from public.recipe_requests$$, '42501', null, 'même connecté, la table ne se lit pas');
select throws_ok($$insert into public.recipe_request_votes (request_id) values (gen_random_uuid())$$, '42501', null,
  'ni ne s''écrit');
select throws_ok($$select public.demander_recette('x')$$, '22023', null, 'un nom d''une lettre est refusé');
select throws_ok($$select public.demander_recette('nom ' || repeat('a', 90))$$, '23514', null, 'un nom trop long aussi');

select pg_temp.qui('00000000-0000-0000-0000-0000000000d2');
select results_eq($$select statut, nouvelle from public.demander_recette('PHO BO')$$,
  $$values ('pending', false)$$, 'le même plat, écrit autrement : la même demande');
select is(pg_temp.voix('pho bo'), 2, 'et une voix de plus');
select public.demander_recette('Pho bo');
select is(pg_temp.voix('pho bo'), 2, 'une seule voix par personne');
select public.demander_recette('Soupe pho');
select public.demander_recette('Gros mots');

-- Décider -----------------------------------------------------------------------------------------
select throws_ok($$select * from public.demandes_relecture()$$, '42501', null, 'la boîte est réservée aux relecteurs');
select throws_ok($$select public.decider_demande(pg_temp.demande('pho bo'), 'listed')$$, '42501', null, 'décider aussi');

select is((select demandes from public.resume_relecture()), 3, 'le résumé du jour compte les demandes');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d4', false);
select is((select count(*)::integer from public.demandes_relecture()), 3, 'le relecteur lit les trois demandes');
select lives_ok($$select public.decider_demande(pg_temp.demande('pho bo'), 'listed')$$, 'il affiche la première');
select is((select proche_nom from public.demandes_relecture() where nom = 'Soupe pho'), 'Phở bò',
  'la demande qui ressemble est proposée');
select is((select statut from public.demandes_relecture() where nom = 'Phở bò'), 'listed',
  'et retrouve ensuite ce qui est à l''ardoise');
select throws_ok($$select public.decider_demande(pg_temp.demande('gros mots'), 'refused')$$, '22023', null,
  'écarter demande une raison');
select lives_ok($$select public.decider_demande(pg_temp.demande('gros mots'), 'refused', null, null, 'Ce n''est pas un plat.')$$,
  'avec une raison, c''est écarté');
select throws_ok($$select public.decider_demande(pg_temp.demande('soupe pho'), 'merged', pg_temp.demande('gros mots'))$$,
  '22023', null, 'on ne réunit qu''avec une demande affichée');
select lives_ok($$select public.decider_demande(pg_temp.demande('soupe pho'), 'merged', pg_temp.demande('pho bo'))$$,
  'réunir deux demandes');
select is(pg_temp.voix('pho bo'), 2, 'la même personne ne compte pas deux fois');

-- L'ardoise ---------------------------------------------------------------------------------------
set local role anon;
select results_eq($$select nom, pays, statut, voix from public.ardoise()$$,
  $$values ('Phở bò', 'Viêt Nam', 'listed', 2)$$, 'l''ardoise se lit sans session');
select throws_ok($$select public.voter_demande(pg_temp.demande('pho bo'), true)$$, '42501', null, 'mais on ne vote pas sans');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d3', false);
select is(public.voter_demande(pg_temp.demande('pho bo'), true), 3, '« Moi aussi »');
select is(public.voter_demande(pg_temp.demande('pho bo'), true), 3, 'deux fois ne compte qu''une');
select is(public.voter_demande(pg_temp.demande('pho bo'), false), 2, 'et se retire');
select results_eq($$select statut, nouvelle from public.demander_recette('soupe pho')$$, $$values ('listed', false)$$,
  'un nom réuni mène à la bonne demande');
select is(pg_temp.voix('pho bo'), 3, 'et lui donne la voix');

select pg_temp.qui('00000000-0000-0000-0000-0000000000d2');
select results_eq($$select nom, statut, a_moi, reponse from public.mes_demandes() order by nom$$,
  $$values ('Gros mots', 'refused', true, 'Ce n''est pas un plat.'), ('Phở bò', 'listed', true, null)$$,
  'une ligne par plat, avec la raison d''un refus');

-- Se connecter ensuite : tout suit, sans voix en double --------------------------------------------
insert into j select public.preparer_rattachement();
select pg_temp.qui('00000000-0000-0000-0000-0000000000d3', false);
select public.rattacher_anonyme((select jeton from j));
select is((select count(*)::integer from public.mes_demandes()), 2, 'les demandes suivent le compte');
select is(pg_temp.voix('pho bo'), 2, 'les deux voix n''en font plus qu''une');

-- Une session effacée laisse sa voix, sans lien ----------------------------------------------------
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-0000000000d1';
select is(pg_temp.voix('pho bo'), 2, 'la voix reste comptée');
select is((select count(*)::integer from public.recipe_requests
            where user_id = '00000000-0000-0000-0000-0000000000d1'), 0, 'sans lien vers la personne');

-- En ligne ----------------------------------------------------------------------------------------
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d4', false);
select public.decider_demande(pg_temp.demande('pho bo'), 'published', null,
  (select id from public.recipes where slug = 'plat-ardoise'));
select is((select count(*)::integer from public.ardoise()), 0, 'une recette en ligne quitte l''ardoise');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d3', false);
select results_eq($$select statut, region, slug from public.mes_demandes() where nom = 'Phở bò'$$,
  $$values ('published', 'essai5', 'plat-ardoise')$$, 'et « Ma participation » mène à la recette');


-- Une recette arrive avec le même nom : la demande est servie toute seule.
select public.demander_recette('Yassa au poulet');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d4', false);
select public.decider_demande(pg_temp.demande('yassa au poulet'), 'listed');
reset role;
insert into public.search_entries (kind, slug, title, labels, names, terms, region_id) values
  ('recette', 'plat-ardoise', 'Poulet yassa', '{Poulet yassa,Yassa au poulet}',
   '{poulet yassa,yassa au poulet}', 'poulet yassa yassa au poulet', 'essai5');
set local role anon;
select is((select count(*)::integer from public.ardoise()), 0, 'la recette du même nom efface la demande de l''ardoise');
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d3', false);
select is((select statut from public.mes_demandes() where nom = 'Yassa au poulet'), 'published',
  'et la personne l''apprend');
select results_eq($$select id, statut from public.demander_recette('Poulet Yassa')$$, $$values (null::uuid, 'published')$$,
  'une recette déjà en ligne ne se demande pas');
select public.demander_recette('Poulet yassa épicé');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d4', false);
select results_eq($$select nom, recette_nom from public.demandes_relecture()$$,
  $$values ('Poulet yassa épicé', 'Poulet yassa')$$, 'la recette qui ressemble est proposée au relecteur');

select * from finish();
rollback;
