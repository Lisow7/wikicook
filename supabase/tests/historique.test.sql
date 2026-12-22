-- Historique, comparaison et contributions (pgTAP, jalon 5, planche E).
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a3', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000b3', 'b@exemple.test', false);
insert into public.profiles (id, pseudo, age_ok_le, regles_ok_le) values
  ('00000000-0000-0000-0000-0000000000a3', 'Camille', now(), now()),
  ('00000000-0000-0000-0000-0000000000b3', 'Sam', now(), now());
insert into public.regions (id, position, name_fr, name_en) values ('essai3', 97, 'Essai', 'Test');
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-histoire', 'essai3', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, created_at)
  select id, null, 'Import de la fiche d’amorçage', '{"titre": "Dal v1"}', '[]', repeat('c', 64), now() - interval '2 days'
    from public.recipes where slug = 'dal-histoire';
insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified, created_at)
  select id, '00000000-0000-0000-0000-0000000000a3', 'Toor dal : 250 g.', '{"titre": "Dal v2"}', '[]', repeat('d', 64), true, now() - interval '1 day'
    from public.recipes where slug = 'dal-histoire';
update public.recipes r set current_version_id = (
  select id from public.recipe_versions v where v.recipe_id = r.id order by created_at desc limit 1)
 where slug = 'dal-histoire';
insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources, status, decision_reason)
  select r.id, r.current_version_id, '00000000-0000-0000-0000-0000000000a3', 'Texte pas relu.',
         '{"titre": "Dal v3"}', '[]', 'pending', null from public.recipes r where slug = 'dal-histoire';
insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources, status, decision_reason)
  select r.id, r.current_version_id, '00000000-0000-0000-0000-0000000000a3', 'Plus de sel.',
         '{"titre": "Dal v3"}', '[]', 'refused', 'La fiche dit déjà 1 c. à café.' from public.recipes r where slug = 'dal-histoire';

set local role anon;
select is((select count(*)::integer from public.historique_fiche('essai3', 'dal-histoire')), 3,
  'le public voit 2 versions et 1 proposition en attente');
select is((select string_agg(coalesce(numero::text, 'p'), ',') from public.historique_fiche('essai3', 'dal-histoire')),
  'p,2,1', 'la plus récente d’abord, versions numérotées');
select ok((select importee and auteur is null from public.historique_fiche('essai3', 'dal-histoire') where numero = 1),
  'la v1 vient de l’import');
select ok((select courante and verifiee and auteur = 'Camille' from public.historique_fiche('essai3', 'dal-histoire') where numero = 2),
  'la v2 est la courante, vérifiée, avec son auteur');
select is((select motif from public.historique_fiche('essai3', 'dal-histoire') where genre = 'proposition'), null,
  'le texte d’une proposition pas relue n’est pas montré');
select is((select public.version_fiche(id) ->> 'titre' from public.historique_fiche('essai3', 'dal-histoire') where numero = 1),
  'Dal v1', 'le contenu d’une version se lit pour comparer');
select throws_ok($$select * from public.mes_propositions()$$, '42501', null, 'pas de contributions sans session');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}', true);
select is((select count(*)::integer from public.mes_propositions()), 2, 'Camille voit ses 2 propositions');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b3","role":"authenticated"}', true);
select is((select count(*)::integer from public.mes_propositions()), 0, 'Sam ne voit pas celles de Camille');

select * from finish();
rollback;
