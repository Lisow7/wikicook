-- Retour arrière de 20261216120000_comptes_carnet.sql (efface les profils et carnets synchronisés).
drop function if exists public.supprimer_mon_compte();
drop function if exists public.fusionner_carnet(jsonb);
drop table if exists public.user_items;
drop table if exists public.profiles;
drop function if exists public.est_membre();
