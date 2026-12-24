-- Contester une décision (pgTAP, planche « À faire ») : une fois, la sienne, et pas après 6 mois.
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a7', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c7', 'r@exemple.test', false);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a7', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000c7', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days');
insert into public.glossary_entries (slug, category, name, allergens_contains, allergens_may_contain, content, content_hash) values
  ('ghee', 'ingredients', 'ghee', '{lait}', '{}', '{}', repeat('1', 64)),
  ('huile-neutre', 'ingredients', 'huile neutre', '{}', '{arachides}', '{}', repeat('2', 64)),
  ('toor-dal', 'ingredients', 'toor dal', '{}', '{}', '{}', repeat('3', 64)),
  ('sel', 'ingredients', 'sel', '{}', '{}', '{}', repeat('4', 64))
on conflict (slug) do update set category = excluded.category,
  allergens_contains = excluded.allergens_contains, allergens_may_contain = excluded.allergens_may_contain;
insert into public.regions (id, position, name_fr, name_en) values ('essai7', 93, 'Essai', 'Test');

create temp table fx (nom text primary key, c jsonb);
insert into fx values ('v1', $j${
  "slug": "dal-recours", "langue": "fr", "titre": "Dal essai", "region": "essai7", "origine": ["Inde"],
  "type": "plat", "statut": "brouillon", "accroche": "Des lentilles.", "portions": 4,
  "preparation_min": 10, "cuisson_min": 40, "niveau": "facile", "prix": 1, "mots_cles": [],
  "ingredients": [{"groupe": "Tout", "liste": [
    {"id": "toor-dal", "nom": "toor dal", "quantite": 200, "unite": "g"},
    {"id": "ghee", "nom": "ghee", "quantite": 1, "unite": "c_soupe"},
    {"id": "sel", "nom": "sel", "quantite": 1, "unite": "c_cafe"}]}],
  "temps": [{"titre": "Cuire", "duree_min": 40, "etapes": [
    {"texte": "Cuire {toor-dal} dans le {ghee} avec le {sel}, cisellé.", "duree_min": 40}]}],
  "sources": [{"titre": "S", "auteur": "A", "url": "https://exemple.test", "niveau": "B", "consulte_le": "2026-12-01"}]
}$j$::jsonb);
grant select on fx to anon, authenticated;

insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-recours', 'essai7', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash, created_at)
  select r.id, 'import', fx.c, fx.c -> 'sources', repeat('a', 64), now() - interval '30 days'
    from public.recipes r, fx where r.slug = 'dal-recours';
update public.recipes r set current_version_id = (select id from public.recipe_versions v where v.recipe_id = r.id)
 where slug = 'dal-recours';

create function pg_temp.qui7(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
create function pg_temp.proposer7(p_chemin text[], p_valeur jsonb) returns uuid language sql as $$
  select p.proposal_id from public.recipes f
    join public.recipe_versions v on v.id = f.current_version_id,
    lateral public.proposer_modification(f.id, v.id, jsonb_set(v.content, p_chemin, p_valeur), v.sources, 'Essai de test') p
   where f.slug = 'dal-recours'
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set local role anon;
select throws_ok($$select public.contester('proposition', gen_random_uuid(), 'Pourquoi')$$, '42501', null, 'sans session, rien');
select throws_ok($$select * from public.contestations()$$, '42501', null, 'un visiteur ne lit pas les contestations');
select lives_ok($$select * from public.resume_relecture()$$, 'le résumé se lit sans session');

set local role authenticated;
select pg_temp.qui7('00000000-0000-0000-0000-0000000000a7');
create temp table p7 as select pg_temp.proposer7('{temps,0,etapes,0,duree_min}', '35') as id;
create temp table s7 as select id from public.signaler('error', null, 'page', 'autre', null, 'Une faute', '{}', null, null, null, false);
select throws_ok($$select public.contester('proposition', (select id from p7), 'Pas encore décidé')$$, 'P0002', null, 'rien à contester avant une décision');
create temp table avant7 as select * from public.resume_relecture();

select pg_temp.qui7('00000000-0000-0000-0000-0000000000c7');
select public.decider_proposition((select id from p7), 'refused', 'Pas de source.');
select public.traiter_signalement((select id from s7), 'refused', 'Déjà juste.');
select throws_ok($$select public.contester('proposition', (select id from p7), 'À sa place')$$, 'P0002', null, 'on ne conteste pas à la place de quelqu’un');

select pg_temp.qui7('00000000-0000-0000-0000-0000000000a7');
select is((select count(*)::integer from public.mes_recours() where contestable), 2, 'les deux refus sont contestables');
select throws_ok($$select public.contester('proposition', (select id from p7), '  a ')$$, '22023', null, 'il faut dire pourquoi');
select lives_ok($$select public.contester('proposition', (select id from p7), 'J’ai ajouté la source.')$$, 'l’auteur conteste');
select lives_ok($$select public.contester('signalement', (select id from s7), 'La faute est au titre.')$$, 'la personne conteste');
select is((select count(*)::integer from public.mes_recours() where contestable), 0, 'plus rien à contester');
select throws_ok($$select public.contester('proposition', (select id from p7), 'Encore')$$, 'P0002', null, 'une seule fois');
select throws_ok($$select * from public.contestations()$$, '42501', null, 'un membre ne lit pas les contestations');
select is((select contestations - (select contestations from avant7) from public.resume_relecture()), 2, 'le résumé compte les contestations');
select is((select propositions - (select propositions from avant7) from public.resume_relecture()), -1, 'à part des nouvelles propositions');

select pg_temp.qui7('00000000-0000-0000-0000-0000000000c7');
select is((select count(*)::integer from public.file_relecture() where slug = 'dal-recours'), 1, 'la proposition revient dans la boîte');
select results_eq($$select texte, premier_motif from public.contestations() where id = (select id from p7)$$,
  $$values ('J’ai ajouté la source.'::text, 'Pas de source.'::text)$$, 'avec le premier motif');
select public.decider_proposition((select id from p7), 'refused', 'La source dit le contraire.');
select is((select count(*)::integer from public.contestations() where id = (select id from p7)), 0, 'une fois tranchée, elle quitte la boîte');
select pg_temp.qui7('00000000-0000-0000-0000-0000000000a7');
select throws_ok($$select public.contester('proposition', (select id from p7), 'Encore')$$, 'P0002', null, 'la seconde décision est définitive');

-- Après 6 mois, plus de recours.
reset role;
update public.proposals set appeal = null, appealed_at = null, decided_at = now() - interval '181 days' where id = (select id from p7);
set local role authenticated;
select throws_ok($$select public.contester('proposition', (select id from p7), 'Trop tard')$$, 'P0002', null, 'plus de recours après 6 mois');

select * from finish();
rollback;
