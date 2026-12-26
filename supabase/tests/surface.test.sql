-- Tout ce que l'API de la base laisse voir ou faire (pgTAP), écrit noir sur blanc. Une table ou une
-- fonction ajoutée sans y penser fait échouer ce test : on l'ajoute ici seulement après avoir vérifié
-- qui doit y avoir accès.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

select is_empty(
  $$select relname from pg_class
     where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity$$,
  'chaque table a ses règles d’accès (RLS)'
);
select is_empty(
  $$select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('v', 'm')$$,
  'aucune vue : elle contournerait les règles des tables'
);

-- Droits d'écriture directe : le carnet de la personne, et quelques colonnes de son profil.
select set_eq(
  $$select c.relname || ' ' || lower(d.droit)
      from pg_class c, (values ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) d (droit),
           (values ('anon'), ('authenticated')) r (role)
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
       and has_table_privilege(r.role, c.oid, d.droit)$$,
  $$values ('user_items delete'), ('user_items insert'), ('user_items update')$$,
  'aucune autre table ne s’écrit directement'
);
select set_eq(
  $$select c.relname || '.' || a.attname || ' ' || lower(d.droit)
      from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped,
           (values ('INSERT'), ('UPDATE')) d (droit), (values ('anon'), ('authenticated')) r (role)
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and c.relname <> 'user_items'
       and has_column_privilege(r.role, c.oid, a.attnum, d.droit)$$,
  $$values ('profiles.age_ok_le insert'), ('profiles.avis_modifications update'),
           ('profiles.avis_signalement update'), ('profiles.id insert'), ('profiles.langue insert'),
           ('profiles.langue update'), ('profiles.pseudo insert'), ('profiles.pseudo update'),
           ('profiles.updated_at update')$$,
  'ni le rôle, ni la date de création, ni les dates d’accord ne s’écrivent'
);
select set_eq(
  $$select relname::text from pg_class
     where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
       and has_any_column_privilege('anon', oid, 'SELECT')$$,
  $$values ('glossary_entries'), ('recipe_ingredients'), ('recipe_versions'), ('recipes'), ('regions'),
           ('search_entries'), ('substitutions')$$,
  'sans compte, seules les tables des recettes et du lexique se lisent'
);

create function pg_temp.ouvertes(p_role text) returns setof text language sql as $$
  select p.proname::text from pg_proc p
   where p.pronamespace = 'public'::regnamespace and p.prorettype <> 'trigger'::regtype
     and has_function_privilege(p_role, p.oid, 'execute')
     and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
$$;
select set_eq(
  $$select pg_temp.ouvertes('anon')$$,
  $$values ('ardoise'), ('avec_ce_que_jai'), ('avis_fiches'), ('essayer_code'), ('etat_du_site'),
           ('fiches_en_alerte'), ('fiches_publiees'), ('historique_fiche'), ('inactif_prevenu'), ('inactifs_a_prevenir'),
           ('normaliser'), ('notes_publiques'), ('recettes_retirees'), ('rechercher'), ('resume_relecture'),
           ('se_desabonner'), ('version_fiche')$$,
  'sans compte, seulement ces fonctions'
);
select set_eq(
  $$select * from pg_temp.ouvertes('authenticated') as f (nom)
     where nom not in (select pg_temp.ouvertes('anon'))$$,
  $$values ('accepter_regles'), ('apercu_modification'), ('avis_proposition'), ('avis_signalement'),
           ('bilan_relecture'), ('contestations'), ('contester'), ('decider_demande'),
           ('decider_proposition'), ('definir_role'), ('demander_recette'), ('demandes_relecture'),
           ('est_membre'), ('est_relecteur'), ('fiches_a_verifier'), ('file_relecture'),
           ('fusionner_carnet'), ('lier_fil_discord'), ('limiter_compte'), ('mes_demandes'),
           ('mes_donnees'), ('mes_propositions'), ('mes_recours'), ('mes_signalements'), ('mon_role'),
           ('noter'), ('noter_visite'), ('preparer_rattachement'), ('proposer_modification'),
           ('publiees_sans_relecture'), ('rattacher_anonyme'), ('restaurer_version'),
           ('resume_compte'), ('retirer_proposition'), ('signalements_relecture'), ('signaler'),
           ('supprimer_mon_compte'), ('traiter_signalement'), ('verifier_fiche'),
           ('verifier_version'), ('voter_demande'),
           -- « Garder la main » : la personne lit ses décisions…
           ('lire_mesure'), ('mes_mesures'),
           -- … et l'administrateur seul agit (gestion.test.sql vérifie le refus des autres).
           ('avertir_compte'), ('avis_mesure'), ('cible_moderation'), ('compte_modere'),
           ('comptes_moderes'), ('contenus_retires'), ('decider_recours'), ('demasquer_version'),
           ('ecrits_du_compte'), ('gestion'), ('journal_decisions'), ('lever_suspension'),
           ('masquer_version'), ('publier_annonce'), ('recours_mesures'), ('regler_contributions'),
           ('remettre_recette'), ('renommer_compte'), ('retirer_recette'), ('suspendre_compte')$$,
  'avec une session, seulement celles-ci en plus'
);
select is_empty(
  $$select proname from pg_proc where pronamespace = 'public'::regnamespace and prosecdef
     and not coalesce(proconfig::text, '') like '%search_path=%'$$,
  'une fonction aux droits élevés fixe toujours son search_path'
);

select * from finish();
rollback;
