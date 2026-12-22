-- Fiches à vérifier (pgTAP, planche « Fiches à vérifier ») : la liste, la vérification et ses refus.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a4', 'm@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c4', 'r@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000d4', 'z@exemple.test', false);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a4', 'Membre', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000c4', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000d4', 'Admin', 'admin', now(), now(), now() - interval '30 days');
insert into public.regions (id, position, name_fr, name_en) values ('essai4', 96, 'Essai', 'Test');

create temp table fx4 (c jsonb);
insert into fx4 values ($j${
  "slug": "dal-verif", "langue": "fr", "titre": "Dal à vérifier", "region": "essai4", "origine": ["Inde"],
  "type": "plat", "statut": "brouillon", "accroche": "Des lentilles.", "portions": 4,
  "preparation_min": 10, "cuisson_min": 40, "niveau": "facile", "prix": 1, "mots_cles": [],
  "ingredients": [{"groupe": "Tout", "liste": [{"id": "sel", "nom": "sel", "quantite": 1, "unite": "c_cafe"}]}],
  "temps": [{"titre": "Cuire", "duree_min": 40, "etapes": [{"texte": "Cuire avec le {sel}.", "duree_min": 40}]}],
  "sources": [{"titre": "S", "auteur": "A", "url": "https://exemple.test", "niveau": "B", "consulte_le": "2026-12-01"}]
}$j$::jsonb);
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price) values
  ('dal-verif', 'essai4', 4, 10, 40, 'easy', 1),
  ('dal-relectrice', 'essai4', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash)
  select r.id, case r.slug when 'dal-relectrice' then '00000000-0000-0000-0000-0000000000c4'::uuid end,
         'import', jsonb_set(fx4.c, '{slug}', to_jsonb(r.slug)), fx4.c -> 'sources', repeat(case r.slug when 'dal-verif' then 'e' else 'f' end, 64)
    from public.recipes r, fx4 where r.region_id = 'essai4';
update public.recipes r set current_version_id = v.id
  from public.recipe_versions v where v.recipe_id = r.id and r.region_id = 'essai4';
grant select on fx4 to authenticated;

create function pg_temp.qui4(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.v4(p text) returns uuid language sql as $$
  select current_version_id from public.recipes where slug = p
$$;
grant execute on all functions in schema pg_temp to authenticated;

set local role anon;
select throws_ok($$select * from public.fiches_a_verifier()$$, '42501', null, 'un visiteur ne voit pas la liste');

set local role authenticated;
select pg_temp.qui4('00000000-0000-0000-0000-0000000000a4');
select throws_ok($$select * from public.fiches_a_verifier()$$, '42501', null, 'un membre ne voit pas la liste');
select throws_ok($$select public.verifier_version(pg_temp.v4('dal-verif'))$$, '42501', null, 'un membre ne vérifie pas');

select pg_temp.qui4('00000000-0000-0000-0000-0000000000c4');
select is((select count(*)::integer from public.fiches_a_verifier() where region = 'essai4'), 2,
  'la relectrice voit les 2 fiches pas vérifiées');
select ok((select a_moi from public.fiches_a_verifier() where slug = 'dal-relectrice'), 'sa propre version est signalée');
select throws_ok($$select public.verifier_version(pg_temp.v4('dal-relectrice'))$$, '42501', null,
  'elle ne vérifie pas sa propre version');
select throws_ok($$select public.verifier_version((select id from public.recipe_versions where content_hash = repeat('f', 64)) )$$,
  '42501', null, 'même par son identifiant');
create temp table ancienne4 as select pg_temp.v4('dal-verif') as id;
select lives_ok($$select public.verifier_version(pg_temp.v4('dal-verif'))$$, 'elle vérifie une fiche importée');
select ok((select verified from public.recipe_versions where id = pg_temp.v4('dal-verif'))
          and (select status from public.recipes where slug = 'dal-verif') = 'verified',
  'la fiche est vérifiée, par une nouvelle version');
select is((select content from public.recipe_versions where id = pg_temp.v4('dal-verif')),
  (select content from public.recipe_versions where id = (select id from ancienne4)), 'le contenu n’a pas changé');
select throws_ok($$select public.verifier_version((select id from ancienne4))$$, '40001', null,
  'une version qui n’est plus la courante est refusée');

select pg_temp.qui4('00000000-0000-0000-0000-0000000000d4');
select lives_ok($$select public.verifier_version(pg_temp.v4('dal-relectrice'))$$, 'l’admin vérifie la version de la relectrice');

select * from finish();
rollback;
