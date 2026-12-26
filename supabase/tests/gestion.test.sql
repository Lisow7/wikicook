-- Garder la main (pgTAP) : qui peut suspendre, retirer, mettre en pause ; et ce que cela bloque vraiment.
-- Rôles essayés : visiteur (anon), membre, nouveau membre, relecteur, administrateur.
begin;
create extension if not exists pgtap with schema extensions;
select plan(84);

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
-- Petite correction (faute d'orthographe) ; allergène retiré.
insert into fx select 'faute', jsonb_set(c, '{temps,0,etapes,0,texte}', '"Cuire {toor-dal} dans le {ghee} avec le {sel}, ciselé."') from fx where nom = 'v1';
insert into fx select 'huile', jsonb_set(c, '{ingredients,0,liste,1}', '{"id": "ghee", "lexique": "huile-neutre", "nom": "huile neutre", "quantite": 1, "unite": "c_soupe"}') from fx where nom = 'faute';

insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-essai', 'essai', 4, 10, 40, 'easy', 1);
insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
  select r.id, 'import', fx.c, fx.c -> 'sources', repeat('a', 64) from public.recipes r, fx where r.slug = 'dal-essai' and fx.nom = 'v1';
update public.recipes r set current_version_id = v.id from public.recipe_versions v where v.recipe_id = r.id;
grant select on fx to anon, authenticated;

create function pg_temp.qui(p uuid, p_anon boolean default false) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', p_anon)::text, true);
$$;
create function pg_temp.fiche() returns uuid language sql as $$ select id from public.recipes where slug = 'dal-essai' $$;
create function pg_temp.courante() returns uuid language sql as $$ select current_version_id from public.recipes where slug = 'dal-essai' $$;
grant execute on all functions in schema pg_temp to anon, authenticated;


create function pg_temp.version(p_n integer) returns uuid language sql security definer as $$
  select id from public.recipe_versions where recipe_id = pg_temp.fiche() order by created_at, id offset p_n - 1 limit 1 $$;
create function pg_temp.dernier(p_genre text) returns uuid language sql security definer as $$
  select id from public.account_measures where kind = p_genre order by created_at desc, id limit 1 $$;
create function pg_temp.proposer(p_nom text) returns text language sql as $$
  select status from public.proposer_modification(pg_temp.fiche(), pg_temp.courante(),
    (select c from fx where nom = p_nom), (select c -> 'sources' from fx where nom = p_nom), 'essai de motif') $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

-- ---------- Réservé à l'administrateur ----------
create temp table gestes (appel text);
insert into gestes values
  ('regler_contributions(''paused'')'), ('publier_annonce(''abc'', ''abc'', null, now() + interval ''1 day'')'),
  ('avertir_compte(''00000000-0000-0000-0000-0000000000a1'', ''bonjour'')'),
  ('suspendre_compte(''00000000-0000-0000-0000-0000000000a1'', ''publicite'', 7, true)'),
  ('lever_suspension(''00000000-0000-0000-0000-0000000000a1'')'),
  ('renommer_compte(''00000000-0000-0000-0000-0000000000a1'', ''Autre'')'),
  ('masquer_version(pg_temp.courante(), ''donnees'')'), ('demasquer_version(pg_temp.courante())'),
  ('retirer_recette(pg_temp.fiche(), ''copie'')'), ('remettre_recette(pg_temp.fiche())'),
  ('decider_recours(gen_random_uuid(), true, ''non'')'), ('gestion()'), ('comptes_moderes()'),
  ('compte_modere(''00000000-0000-0000-0000-0000000000a1'')'),
  ('ecrits_du_compte(''00000000-0000-0000-0000-0000000000a1'')'), ('contenus_retires()'),
  ('cible_moderation(''essai'', ''dal-essai'')'), ('recours_mesures()'), ('journal_decisions()');
grant select on gestes to authenticated;
create function pg_temp.refusees() returns integer language plpgsql as $$
declare g record; n integer := 0;
begin
  for g in select appel from gestes loop
    begin
      execute 'select public.' || g.appel;
    exception when insufficient_privilege then n := n + 1;
    end;
  end loop;
  return n;
end $$;
grant execute on function pg_temp.refusees() to authenticated;
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select is(pg_temp.refusees(), 19, 'un membre ne peut faire aucun des gestes de l’administrateur');
select pg_temp.qui('00000000-0000-0000-0000-0000000000c1');
select is(pg_temp.refusees(), 19, 'un relecteur non plus');
select throws_ok($$select * from public.account_measures$$, '42501', null, 'les décisions ne se lisent pas directement');
select throws_ok($$select * from public.site_settings$$, '42501', null, 'les réglages non plus');

-- ---------- Tout relire, puis en pause ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select lives_ok($$select public.regler_contributions('review')$$, 'l’administrateur fait tout relire');
select throws_ok($$select public.regler_contributions('fermé')$$, '22023', null, 'un état inconnu est refusé');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select is(pg_temp.proposer('faute'), 'pending', 'une petite correction attend alors un relecteur');
select ok((select 'tout_relire' = any (categories) from public.apercu_modification(pg_temp.fiche(),
  (select c from fx where nom = 'faute'))), 'et la personne le sait avant d’envoyer');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select public.regler_contributions('paused');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select pg_temp.proposer('faute')$$, 'WK001', null, 'en pause, personne ne propose');
select throws_ok($$select public.demander_recette('Plat inventé')$$, 'WK001', null, 'ni ne demande de recette');
select lives_ok($$select public.signaler('error', pg_temp.fiche(), 'temps', 'temps')$$, 'les signalements restent ouverts');
reset role;
set local role anon;
select is((select contributions from public.etat_du_site()), 'paused', 'le site le dit à tout le monde');
reset role;
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select public.regler_contributions('open');

-- ---------- Annonce ----------
select throws_ok($$select public.publier_annonce('Bonjour', null, null, now() + interval '1 day')$$, '22023', null, 'une annonce est écrite dans les deux langues');
select throws_ok($$select public.publier_annonce('Bonjour', 'Hello', null, now() - interval '1 day')$$, '22023', null, 'et finit plus tard');
select public.publier_annonce('Bonjour', 'Hello', '/conditions', now() + interval '1 day');
select is((select annonce_en || lien from public.etat_du_site()), 'Hello/conditions', 'l’annonce se lit');
reset role;
update public.site_settings set notice_until = now() - interval '1 minute';
select is((select annonce_fr from public.etat_du_site()), null, 'finie, elle disparaît toute seule');
set local role authenticated;
select lives_ok($$select public.publier_annonce(null, null, null, null)$$, 'l’administrateur l’enlève');

-- ---------- Avertir ----------
select throws_ok($$select public.avertir_compte('00000000-0000-0000-0000-0000000000d1', 'bonjour')$$, '55000', null, 'un administrateur ne se vise pas');
select ok(public.avertir_compte('00000000-0000-0000-0000-0000000000a1', 'Merci de ne pas recommencer.') is not null, 'l’administrateur avertit');
select is((select genre || message from public.avis_mesure(pg_temp.dernier('warning'))), 'warningMerci de ne pas recommencer.', 'et lit l’adresse pour écrire');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::integer from public.avis_mesure(pg_temp.dernier('warning'))), 0, 'personne d’autre ne lit cette adresse');
select is((select genre || lue from public.mes_mesures()), 'warningfalse', 'la personne lit son avertissement');
select public.lire_mesure(pg_temp.dernier('warning'));
select ok((select lue from public.mes_mesures()), '« J’ai compris »');
select is(pg_temp.proposer('huile'), 'pending', 'rien n’est bloqué');
select pg_temp.qui('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::integer from public.mes_mesures()), 0, 'un autre compte ne lit pas les siennes');

-- ---------- Suspendre ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select throws_ok($$select public.suspendre_compte('00000000-0000-0000-0000-0000000000a1', 'antipathie', 7, false)$$, '22023', null, 'un motif est obligatoire');
select ok(public.suspendre_compte('00000000-0000-0000-0000-0000000000a1', 'publicite', 30, true) is not null, 'l’administrateur suspend');
select is((select count(*)::integer from public.comptes_moderes() where suspendu), 1, 'le compte est dans la liste des suspendus');
select is((public.compte_modere('00000000-0000-0000-0000-0000000000a1') ->> 'refusees')::integer, 2, 'ses propositions en attente sont retirées');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select pg_temp.proposer('faute')$$, 'WK002', null, 'suspendu, on ne propose plus');
select throws_ok($$select public.signaler('error', pg_temp.fiche(), 'temps', 'temps')$$, 'WK002', null, 'ni ne signale d’erreur');
select throws_ok($$select public.noter(pg_temp.fiche(), 5::smallint)$$, 'WK002', null, 'ni ne note');
select throws_ok($$select public.demander_recette('Plat inventé')$$, 'WK002', null, 'ni ne demande de recette');
select throws_ok($$update public.profiles set pseudo = 'Zut' where id = auth.uid()$$, 'WK002', null, 'ni ne change de nom');
select lives_ok($$select public.signaler('illegal', pg_temp.fiche(), 'page', 'copie', null, null, '{}', 'Ma photo sans accord', 'Camille', 'a@exemple.test', true)$$, 'un contenu illicite se signale toujours');
select lives_ok($$insert into public.user_items (user_id, cle, v, t) values (auth.uid(), 'favori:essai/dal-essai', '1', 1)$$, 'le carnet marche');
select is((select status from public.recipes where id = pg_temp.fiche()), 'draft', 'et les recettes se lisent');
select ok(public.mes_donnees() -> 'decisions' -> 0 ->> 'genre' is not null, 'les décisions sont dans « mes données »');
select is(public.contester('mesure', pg_temp.dernier('suspension'), 'Ce n’était pas de la publicité.'), null, 'la personne conteste');
select throws_ok($$select public.contester('mesure', pg_temp.dernier('suspension'), 'Encore moi.')$$, 'P0002', null, 'une seule fois');
select pg_temp.qui('00000000-0000-0000-0000-0000000000b1');
select throws_ok($$select public.contester('mesure', pg_temp.dernier('warning'), 'Pas pour moi.')$$, 'P0002', null, 'on ne conteste que ce qui nous concerne');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select is((select contestations from public.resume_relecture()), 1, 'la contestation compte dans le résumé du jour');
select is((select pseudo || genre from public.recours_mesures()), 'Camillesuspension', 'elle arrive chez l’administrateur');
select throws_ok($$select public.decider_recours(pg_temp.dernier('suspension'), true, '')$$, '22023', null, 'maintenir se motive');
select lives_ok($$select public.decider_recours(pg_temp.dernier('suspension'), false, null)$$, 'ou la suspension est levée');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$select public.noter(pg_temp.fiche(), 5::smallint)$$, 'et l’on peut de nouveau écrire');
reset role;
insert into public.account_measures (user_id, kind, reason, ends_at) values
  ('00000000-0000-0000-0000-0000000000a1', 'suspension', 'insultes', now() - interval '1 minute');
select ok(not public.est_suspendu('00000000-0000-0000-0000-0000000000a1'), 'une suspension finie se lève toute seule');
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select public.suspendre_compte('00000000-0000-0000-0000-0000000000c1', 'insultes', null, false);
select pg_temp.qui('00000000-0000-0000-0000-0000000000c1');
select ok(not public.est_relecteur(), 'un relecteur suspendu ne relit plus');

-- ---------- Renommer ----------
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select lives_ok($$select public.renommer_compte('00000000-0000-0000-0000-0000000000a1', 'Contributeur 4127')$$, 'l’administrateur change un nom');
select throws_ok($$select public.renommer_compte('00000000-0000-0000-0000-0000000000a1', '  ')$$, '22023', null, 'jamais par un nom vide');
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$update public.profiles set pseudo = 'camille' where id = auth.uid()$$, '23514', null, 'l’ancien nom ne se reprend pas');
select lives_ok($$update public.profiles set pseudo = 'Noor' where id = auth.uid()$$, 'un autre, oui');

-- ---------- Masquer une version ----------
select is(pg_temp.proposer('faute'), 'published', 'une deuxième version paraît');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
reset role;
-- Tout naît au même instant dans cette transaction : l'import passe avant.
update public.recipe_versions set created_at = now() - interval '2 days' where reason = 'import' and recipe_id = pg_temp.fiche();
set local role authenticated;
select is((select numero || pseudo || masquable from public.cible_moderation('essai', 'dal-essai')), '2Noortrue', '« Agir » vise la version en ligne et son auteur');
select is((select en_ligne from public.masquer_version(pg_temp.courante(), 'donnees')), 1, 'masquée, elle laisse la place à celle d’avant');
select is(pg_temp.courante(), pg_temp.version(1), 'la version 1 est en ligne');
select throws_ok($$select public.masquer_version(pg_temp.version(1), 'donnees')$$, '55000', null, 'la seule version visible ne se masque pas');
select throws_ok($$select public.restaurer_version(pg_temp.version(2), 'essai')$$, 'P0002', null, 'une version masquée ne se restaure pas');
reset role;
set local role anon;
select is((select count(*)::integer from public.recipe_versions where recipe_id = pg_temp.fiche()), 1, 'son texte ne se lit plus par l’API de la base');
select is(public.version_fiche(pg_temp.version(2)), null, 'ni par l’Historique');
select is((select masquee || coalesce(motif, '-') || auteur from public.historique_fiche('essai', 'dal-essai') where numero = 2),
  'donnees-Noor', 'qui garde l’auteur et dit pourquoi, sans le texte');
reset role;
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select is((select titre || numero from public.mes_mesures() where genre = 'hidden'), 'Dal essai2', 'l’auteur est prévenu');
select lives_ok($$select public.contester('mesure', (select id from public.mes_mesures() where genre = 'hidden'), 'Ce texte est de moi')$$, 'il peut contester');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select lives_ok($$select public.demasquer_version(pg_temp.version(2))$$, 'la version redevient lisible');
select is((select count(*)::integer from public.recours_mesures()), 0, 'une décision défaite ne reste pas à relire');
select isnt(public.version_fiche(pg_temp.version(2)), null, 'dans l’Historique');

-- ---------- Retirer une recette ----------
select is(public.retirer_recette(pg_temp.fiche(), 'copie'), null, 'une recette importée se retire, sans auteur à prévenir');
reset role;
set local role anon;
select is((select count(*)::integer from public.recipes where slug = 'dal-essai'), 0, 'elle quitte l’API de la base');
select is((select count(*)::integer from public.recipe_versions where id = pg_temp.version(1)), 0, 'avec toutes ses versions');
select is((select count(*)::integer from public.fiches_publiees() where slug = 'dal-essai'), 0, 'les recettes du site');
select is((select count(*)::integer from public.search_entries where slug = 'dal-essai'), 0, 'et la recherche');
select is((select titre || motif from public.recettes_retirees() where slug = 'dal-essai'), 'Dal essaicopie', 'son adresse dit pourquoi');
select is((select count(*)::integer from public.historique_fiche('essai', 'dal-essai')), 0, 'son historique est fermé');
reset role;
select public.recalculer_derives((select id from public.recipes where slug = 'dal-essai'));
select is((select count(*)::integer from public.search_entries where slug = 'dal-essai'), 0, 'un import ne la remet pas dans la recherche');
set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a1');
select throws_ok($$select * from public.proposer_modification((select recette from public.cible_moderation('essai', 'dal-essai')), null, '{}', '[]', 'essai')$$, '42501', null, 'un membre ne la retrouve pas');
select pg_temp.qui('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::integer from public.contenus_retires()), 1, 'l’administrateur la retrouve');
select lives_ok($$select public.remettre_recette((select id from public.contenus_retires()))$$, 'et la remet en ligne');
select is((select count(*)::integer from public.search_entries where slug = 'dal-essai'), 1, 'recherche comprise');
select ok((select count(*) from public.journal_decisions()) >= 12, 'chaque geste est au journal');
select is((select count(*)::integer from public.ecrits_du_compte('00000000-0000-0000-0000-0000000000a1') where genre = 'version'), 1, 'on relit tout ce qu’un compte a écrit');
select lives_ok($$select public.signaler('error', null, 'mot:ghee', 'definition', null, 'Autre chose')$$, 'un mot du lexique se signale');

-- ---------- Durées ----------
reset role;
select is(public.purger_mesures(), 0, 'rien ne s’efface avant un an');
select public.purger_mesures(now() + interval '13 months');
select is((select count(*)::integer from public.account_measures), 1, 'après, il ne reste qu’une suspension sans fin');
select public.effacer_compte('00000000-0000-0000-0000-0000000000c1', 'essai');
select is((select count(*)::integer from public.account_measures), 0, 'supprimer le compte efface ce qui le concerne');

select * from finish();
rollback;
