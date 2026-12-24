-- Deux états (pgTAP, planche « À faire ») : ce qui fait tomber « vérifiée », et ce qui la garde.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a5', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000b5', 'n@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c5', 'r@exemple.test', false);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a5', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000b5', 'Novice', 'member', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000c5', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days');
insert into public.glossary_entries (slug, category, name, allergens_contains, allergens_may_contain, content, content_hash) values
  ('ghee', 'ingredients', 'ghee', '{lait}', '{}', '{}', repeat('1', 64)),
  ('huile-neutre', 'ingredients', 'huile neutre', '{}', '{arachides}', '{}', repeat('2', 64)),
  ('toor-dal', 'ingredients', 'toor dal', '{}', '{}', '{}', repeat('3', 64)),
  ('sel', 'ingredients', 'sel', '{}', '{}', '{}', repeat('4', 64))
on conflict (slug) do update set category = excluded.category,
  allergens_contains = excluded.allergens_contains, allergens_may_contain = excluded.allergens_may_contain;
insert into public.regions (id, position, name_fr, name_en) values ('essai5', 95, 'Essai', 'Test');

create temp table fx (nom text primary key, c jsonb);
insert into fx values ('v1', $j${
  "slug": "dal-etats", "langue": "fr", "titre": "Dal essai", "region": "essai5", "origine": ["Inde"],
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

-- Importée il y a 5 jours, vérifiée il y a 3 jours, petite correction hier.
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-etats', 'essai5', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash, verified, created_at)
  select r.id, x.motif, fx.c, fx.c -> 'sources', repeat(x.h, 64), x.ok, now() - x.il_y_a
    from public.recipes r, fx, (values
      ('import', 'a', false, interval '5 days'),
      ('Fiche relue', 'b', true, interval '3 days'),
      ('Faute', 'c', true, interval '1 day')) x(motif, h, ok, il_y_a)
   where r.slug = 'dal-etats';
update public.recipes r set status = 'verified', current_version_id = (
  select id from public.recipe_versions v where v.recipe_id = r.id order by created_at desc limit 1)
 where slug = 'dal-etats';

create function pg_temp.qui5(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', false)::text, true);
$$;
create function pg_temp.f5() returns table (id uuid, version uuid, etat text) language sql as $$
  select id, current_version_id, status from public.recipes where slug = 'dal-etats'
$$;
create function pg_temp.le5() returns timestamptz language sql as $$
  select verifiee_le from public.fiches_publiees() where region = 'essai5'
$$;
create function pg_temp.proposer5(p_chemin text[], p_valeur jsonb) returns uuid language sql as $$
  select p.proposal_id from pg_temp.f5() f
    join public.recipe_versions v on v.id = f.version,
    lateral public.proposer_modification(f.id, v.id, jsonb_set(v.content, p_chemin, p_valeur), v.sources, 'Essai de test') p
$$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set local role anon;
select is(pg_temp.le5(), now() - interval '3 days', 'vérifiée depuis la relecture, pas depuis la petite correction');

-- Compte récent, changement anodin : relu, puis accepté sans faire tomber la vérification.
set local role authenticated;
select pg_temp.qui5('00000000-0000-0000-0000-0000000000b5');
create temp table p1 as select pg_temp.proposer5('{accroche}', '"Des lentilles fondantes."') as id;
select is((select etat from pg_temp.f5()), 'verified', 'une proposition en attente laisse la fiche vérifiée');
select pg_temp.qui5('00000000-0000-0000-0000-0000000000c5');
select is((select categories from public.proposals where id = (select id from p1)), array['nouveau_compte'], 'relue seulement parce que le compte est récent');
select lives_ok($$select public.decider_proposition((select id from p1), 'validated')$$, 'la relectrice accepte');
select is((select etat from pg_temp.f5()), 'verified', 'un changement anodin accepté garde « vérifiée »');

-- Changement sensible : la vérification tombe et la fiche revient dans « à vérifier ».
select pg_temp.qui5('00000000-0000-0000-0000-0000000000a5');
create temp table p2 as select pg_temp.proposer5('{temps,0,etapes,0,duree_min}', '35') as id;
select pg_temp.qui5('00000000-0000-0000-0000-0000000000c5');
select lives_ok($$select public.decider_proposition((select id from p2), 'validated')$$, 'la relectrice accepte une autre cuisson');
select is((select etat from pg_temp.f5()), 'draft', 'une cuisson changée fait tomber la vérification');
select is(pg_temp.le5(), null, 'plus de date de vérification');
select is((select count(*)::integer from public.fiches_a_verifier() where slug = 'dal-etats'), 1, 'la fiche est de nouveau à vérifier');

-- Restaurer une version autrefois vérifiée ne la revérifie pas.
select lives_ok($$select public.restaurer_version((select id from public.recipe_versions where reason = 'Fiche relue' and content ->> 'slug' = 'dal-etats'), 'Retour en arrière')$$, 'la relectrice restaure');
select is((select etat from pg_temp.f5()), 'draft', 'une version restaurée est à vérifier');

select * from finish();
rollback;
