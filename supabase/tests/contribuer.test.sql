-- Contribuer, relire, signaler, noter (pgTAP, jalon 5) : qui peut faire quoi, et la relecture ciblée.
-- Rôles essayés : visiteur (anon), compte anonyme, membre, nouveau membre, relecteur, admin.
begin;
create extension if not exists pgtap with schema extensions;
select plan(66);

-- Personnes : a = membre ancien, n = nouveau membre, r = relecteur, z = admin, x = compte anonyme.
insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000b1', 'n@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000c1', 'r@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000d1', 'z@exemple.test', false),
  ('00000000-0000-0000-0000-0000000000e1', null, true);
insert into public.profiles (id, pseudo, role, age_ok_le, regles_ok_le, created_at) values
  ('00000000-0000-0000-0000-0000000000a1', 'Camille', 'member', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000b1', 'Novice', 'member', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000c1', 'Relectrice', 'reviewer', now(), now(), now() - interval '30 days'),
  ('00000000-0000-0000-0000-0000000000d1', 'Lisow', 'admin', now(), now(), now() - interval '30 days');

-- Lexique minimal et une fiche importée.
insert into public.glossary_entries (slug, category, name, allergens_contains, allergens_may_contain, content, content_hash) values
  ('ghee', 'ingredients', 'ghee', '{lait}', '{}', '{}', repeat('1', 64)),
  ('huile-neutre', 'ingredients', 'huile neutre', '{}', '{arachides}', '{}', repeat('2', 64)),
  ('toor-dal', 'ingredients', 'toor dal', '{}', '{}', '{}', repeat('3', 64)),
  ('sel', 'ingredients', 'sel', '{}', '{}', '{}', repeat('4', 64))
on conflict (slug) do update set category = excluded.category,
  allergens_contains = excluded.allergens_contains, allergens_may_contain = excluded.allergens_may_contain;
insert into public.regions (id, position, name_fr, name_en) values ('essai', 99, 'Essai', 'Test');
select ok(public.fiche_importee((select id from public.recipes where slug = 'nulle-part')), 'une fiche inconnue sera importée');

create temp table fx (nom text primary key, c jsonb);
insert into fx values ('v1', $j${
  "slug": "dal-essai", "langue": "fr", "titre": "Dal essai", "region": "essai", "origine": ["Inde"],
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
-- Petite correction (faute d'orthographe) ; allergène retiré ; cuisson baissée ; sel doublé.
insert into fx select 'faute', jsonb_set(c, '{temps,0,etapes,0,texte}', '"Cuire {toor-dal} dans le {ghee} avec le {sel}, ciselé."') from fx where nom = 'v1';
insert into fx select 'huile', jsonb_set(c, '{ingredients,0,liste,1}', '{"id": "ghee", "lexique": "huile-neutre", "nom": "huile neutre", "quantite": 1, "unite": "c_soupe"}') from fx where nom = 'faute';
insert into fx select 'rapide', jsonb_set(c, '{temps,0,etapes,0,duree_min}', '20') from fx where nom = 'faute';
insert into fx select 'sale', jsonb_set(c, '{ingredients,0,liste,2,quantite}', '2') from fx where nom = 'faute';
insert into fx select 'inconnu', jsonb_set(c, '{ingredients,0,liste,0,id}', '"mystere"') from fx where nom = 'faute';
insert into fx select 'renomme', jsonb_set(c, '{ingredients,0,liste,1,nom}', '"huile de sésame"') from fx where nom = 'faute';
insert into fx select 'four', jsonb_set(c, '{temps,0,etapes,0,texte}', '"Cuire {toor-dal} dans le {ghee} avec le {sel} à 180 °C."') from fx where nom = 'faute';
insert into fx select 'tiede', jsonb_set(c, '{temps,0,etapes,0,texte}', '"Cuire {toor-dal} dans le {ghee} avec le {sel} à 60 °C."') from fx where nom = 'faute';
insert into fx select 'traces', jsonb_set(c, '{ingredients,0,liste,0}', '{"id": "toor-dal", "lexique": "huile-neutre", "nom": "toor dal", "quantite": 200, "unite": "g"}') from fx where nom = 'faute';
insert into fx select 'lien', jsonb_set(c, '{temps,0,etapes,0,texte}', '"Voir https://pub.test"') from fx where nom = 'v1';

insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-essai', 'essai', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select r.id, 'Import de la fiche d’amorçage', fx.c, fx.c -> 'sources', repeat('a', 64) from public.recipes r, fx where r.slug = 'dal-essai' and fx.nom = 'v1';
update public.recipes r set current_version_id = v.id from public.recipe_versions v where v.recipe_id = r.id;
grant select on fx to anon, authenticated;

create function pg_temp.qui(p uuid, p_anon boolean default false) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', p_anon)::text, true);
$$;
create function pg_temp.fiche() returns uuid language sql as $$ select id from public.recipes where slug = 'dal-essai' $$;
create function pg_temp.courante() returns uuid language sql as $$ select current_version_id from public.recipes where slug = 'dal-essai' $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

select ok(
  (select bool_and(relrowsecurity) from pg_class where oid in (
    'public.proposals'::regclass, 'public.reviews'::regclass, 'public.reports'::regclass,
    'public.ratings'::regclass, 'public.audit_log'::regclass, 'public.rate_counters'::regclass)),
  'RLS activée sur les six nouvelles tables'
);

-- ---------- Visiteur sans session ----------
set local role anon;
select throws_ok($$select * from public.proposals$$, '42501', null, 'un visiteur ne lit aucune proposition');
select throws_ok($$select * from public.reports$$, '42501', null, 'un visiteur ne lit aucun signalement');
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), '{}', '[]', 'essai')$$, '42501', null, 'un visiteur ne modifie pas');
select throws_ok($$select public.signaler('error', pg_temp.fiche(), 'etape:1:1', 'temps')$$, '42501', null, 'un visiteur sans session ne signale pas');
select is((select avis from public.avis_fiches() where recipe_id = pg_temp.fiche()), 0, 'un visiteur lit les avis (aucun)');
reset role;

-- ---------- Compte anonyme ----------
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000e1', true);
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), (select c from fx where nom = 'faute'), (select c -> 'sources' from fx where nom = 'faute'), 'Faute')$$,
  '42501', null, 'un compte anonyme ne modifie pas');
select is((select code from public.signaler('error', pg_temp.fiche(), 'etape:1:1', 'allergene', 'ghee', 'il manque arachide', array['cuisine'])),
  '#0000-0000', 'un compte anonyme signale et reçoit son code');
select is((select count(*)::int from public.reports), 1, 'il voit son signalement');
select ok((select bandeau_allergene from public.avis_fiches() where recipe_id = pg_temp.fiche()), 'un signalement « allergène » affiche le bandeau');
select lives_ok($$select public.signaler('error', pg_temp.fiche(), 'temps', 'temps') from generate_series(1, 4)$$, 'jusqu’à 5 signalements par heure');
select throws_ok($$select public.signaler('error', pg_temp.fiche(), 'temps', 'temps')$$, '54001', null, 'le 6e signalement de l’heure est refusé');
select throws_ok($$select public.signaler('illegal', pg_temp.fiche(), 'photo', 'copie')$$, '54001', null, 'la limite vaut pour tous les signalements');
select throws_ok($$update public.reports set status = 'fixed'$$, '42501', null, 'on ne change pas le statut de son signalement');
select lives_ok($$select public.noter(pg_temp.fiche(), 5::smallint, array['facile'])$$, 'un compte anonyme note');
select throws_ok($$select public.noter(pg_temp.fiche(), 6::smallint)$$, '23514', null, 'pas plus de 5 étoiles');

-- ---------- Membre ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.reports), 0, 'un membre ne voit pas les signalements des autres');
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), (select c from fx where nom = 'lien'), (select c -> 'sources' from fx where nom = 'lien'), 'Pub')$$,
  '22023', null, 'pas de lien extérieur dans une étape');
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), (select c from fx where nom = 'v1'), (select c -> 'sources' from fx where nom = 'v1'), 'Rien')$$,
  '22023', null, 'une modification vide est refusée');
select is((select status from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), (select c from fx where nom = 'faute'), (select c -> 'sources' from fx where nom = 'faute'), 'Faute d’orthographe')),
  'published', 'une petite correction est publiée tout de suite');
select is((select content #>> '{temps,0,etapes,0,texte}' from public.recipe_versions where id = pg_temp.courante()),
  'Cuire {toor-dal} dans le {ghee} avec le {sel}, ciselé.', 'la fiche publique a changé');
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), (select id from public.recipe_versions where recipe_id = pg_temp.fiche() and reason = 'Import de la fiche d’amorçage'), (select c from fx where nom = 'huile'), (select c -> 'sources' from fx where nom = 'huile'), 'Vieille base')$$,
  '40001', null, 'partir d’une version dépassée est signalé (conflit)');

create temp table res as
  select * from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(), (select c from fx where nom = 'huile'), (select c -> 'sources' from fx where nom = 'huile'), 'Version végane');
select is((select status from res), 'pending', 'retirer un allergène passe en relecture');
select is((select alerts -> 0 ->> 'code' from res), 'allergene_retire', 'et lève l’alerte « allergène retiré »');
select is((select urgency from public.proposals where id = (select proposal_id from res)), 1::smallint, 'en tête de file (sécurité)');
select is((select content #>> '{ingredients,0,liste,1,nom}' from public.recipe_versions where id = pg_temp.courante()), 'ghee', 'la fiche publique garde le ghee');
reset role;
select is((select status from public.recipes where slug = 'dal-essai'), 'draft', 'une proposition en attente ne change pas l’état de la fiche');
select ok(not public.fiche_importee(pg_temp.fiche()), 'modifiée dans le site, la fiche n’est plus écrasée par l’import');
select is((select count(*)::int from public.search_entries where kind = 'recette' and slug = 'dal-essai' and terms like '%huile%'), 0, 'l’index de recherche suit la version publiée');
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select public.decider_proposition((select proposal_id from res), 'validated')$$, '42501', null, 'un membre ne valide pas');
select throws_ok($$update public.recipe_versions set reason = 'x'$$, '42501', null, 'personne ne modifie une version');
select throws_ok($$select public.definir_role('00000000-0000-0000-0000-0000000000a1', 'admin')$$, '42501', null, 'un membre ne se nomme pas relecteur');
select is((select count(*)::int from public.audit_log), 0, 'le journal est vide pour un membre');

-- Classement des autres cas (fonction pure, rôle propriétaire).
reset role;
select is((select urgency from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'rapide'), false)), 1::smallint, 'cuisson baissée de 50 % : alerte');
select is((select alerts -> 0 ->> 'code' from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'rapide'), false)), 'cuisson_baisse', 'alerte « cuisson baissée »');
select ok((select 'dosage' = any (categories) from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'sale'), false)), 'une dose de sel changée est relue');
select ok((select 'ingredient_inconnu' = any (categories) from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'inconnu'), false)), 'un ingrédient hors lexique est relu');
select is((select categories from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'renomme'), false)), array['ingredient_renomme'], 'un ingrédient renommé sous le même lien est relu');
select is((select alerts -> 0 ->> 'detail' from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'renomme'), false)), 'ghee → huile de sésame', 'l’alerte montre les deux noms');
select is((select urgency from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'renomme'), false)), 1::smallint, 'et passe en tête de file');
select is((select categories from public.classer_modification((select c from fx where nom = 'v1'), (select c from fx where nom = 'faute'), false)), '{}'::text[], 'une faute corrigée dans une étape ne passe pas en relecture');
select is((select categories from public.classer_modification((select c from fx where nom = 'four'), (select c from fx where nom = 'tiede'), false)), array['cuisson'], 'une température changée est relue');
select is((select alerts -> 0 ->> 'code' from public.classer_modification((select c from fx where nom = 'four'), (select c from fx where nom = 'tiede'), false)), 'temperature_baisse', '180 → 60 °C : alerte « température baissée »');
select is((select alerts from public.classer_modification((select c from fx where nom = 'tiede'), (select c from fx where nom = 'four'), false)), '[]'::jsonb, 'une température plus haute est relue sans alerte');
select is((select categories from public.classer_modification((select c from fx where nom = 'faute'), (select c from fx where nom = 'traces'), false)), array['allergenes'], 'des traces d’allergène ajoutées sont relues');
select ok((select 'fiche_sensible' = any (categories) from public.classer_modification((select c from fx where nom = 'v1'), (select c from fx where nom = 'faute'), true)), 'sur une fiche sensible, tout est relu');

-- ---------- Nouveau membre ----------
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000b1');
select is((select status from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(),
  jsonb_set((select c from fx where nom = 'faute'), '{accroche}', '"Des lentilles fondantes."'), (select c -> 'sources' from fx where nom = 'faute'), 'Accroche plus précise')),
  'pending', 'un compte de moins de 7 jours est toujours relu');
select throws_ok($$select public.proposer_modification(pg_temp.fiche(), pg_temp.courante(),
  (select c from fx where nom = 'faute'),
  (select c -> 'sources' from fx where nom = 'faute') || '[{"titre": "Pub", "auteur": "X", "url": "https://ailleurs.test", "niveau": "C", "consulte_le": "2026-12-01"}]', 'Nouvelle source')$$,
  '22023', null, 'un compte de moins de 7 jours n’ajoute pas de lien vers un autre site');
select is((select count(*)::int from public.proposals), 1, 'il ne voit que sa proposition');

-- ---------- Relecteur ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000c1');
select is((select count(*)::int from public.proposals where status = 'pending'), 2, 'un relecteur voit la file');
select is((select count(*)::int from public.reports where kind = 'error'), 5, 'un relecteur voit les erreurs signalées');
select throws_ok($$select public.decider_proposition((select proposal_id from res), 'refused', '')$$, '22023', null, 'refuser exige un motif');
select lives_ok($$select public.decider_proposition((select proposal_id from res), 'validated')$$, 'un relecteur valide');
select is((select content #>> '{ingredients,0,liste,1,nom}' from public.recipe_versions where id = pg_temp.courante()), 'huile neutre', 'la fiche publique change après validation');
select ok((select not verified from public.recipe_versions where id = pg_temp.courante()), 'accepter une modification ne vérifie pas toute la fiche');
select throws_ok($$select public.decider_proposition((select id from public.proposals where status = 'pending'), 'validated')$$, '40001', null, 'une proposition partie d’une ancienne version demande un choix');

-- Une proposition du relecteur lui-même : il ne peut pas la valider (un admin existe).
select pg_temp.qui('00000000-0000-0000-0000-0000000000c1');
create temp table res2 as
  select * from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(),
    jsonb_set((select content from public.recipe_versions where id = pg_temp.courante()), '{ingredients,0,liste,2,quantite}', '2'),
    (select c -> 'sources' from fx where nom = 'faute'), 'Plus de sel');
select throws_ok($$select public.decider_proposition((select proposal_id from res2), 'validated')$$, '42501', null, 'un relecteur ne valide pas sa propre modification');

-- ---------- Admin ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::int from public.audit_log), 1, 'l’admin lit le journal');
select lives_ok($$select public.restaurer_version((select id from public.recipe_versions where recipe_id = pg_temp.fiche() and reason = 'Import de la fiche d’amorçage'), 'Retour à l’import')$$, 'un relecteur restaure une version');
select is((select content #>> '{ingredients,0,liste,1,nom}' from public.recipe_versions where id = pg_temp.courante()), 'ghee', 'la restauration crée une version identique');

-- Admin seul relecteur : il peut valider sa propre modification, et c'est marqué.
select lives_ok($$select public.definir_role('00000000-0000-0000-0000-0000000000c1', 'member')$$, 'l’admin retire un rôle');
create temp table res3 as
  select * from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(),
    (select c from fx where nom = 'rapide'), (select c -> 'sources' from fx where nom = 'rapide'), 'Cuisson plus courte');
select lives_ok($$select public.decider_proposition((select proposal_id from res3), 'validated')$$, 'l’admin seul relecteur valide sa modification');
select ok((select self_review from public.reviews where proposal_id = (select proposal_id from res3)), 'l’auto-relecture est marquée');

-- La personne qui a restauré supprime son compte : sa version reste protégée de l'import.
reset role;
update public.recipe_versions set author_id = null, proposal_id = null, verified = false where id = pg_temp.courante();
select ok(not public.fiche_importee(pg_temp.fiche()), 'une version sans auteur qui ne vient pas de l’import n’est pas écrasée');
update public.recipes set current_version_id = (select id from public.recipe_versions where recipe_id = pg_temp.fiche() and reason = 'Import de la fiche d’amorçage') where slug = 'dal-essai';
select ok(public.fiche_importee(pg_temp.fiche()), 'la version importée, elle, suit toujours le dépôt');

select * from finish();
rollback;
