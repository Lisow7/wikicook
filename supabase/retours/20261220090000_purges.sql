-- Retour arrière de 20261220090000_purges.sql. Les signalements et notes déjà détachés
-- d'une personne (user_id vide) sont effacés : l'ancien schéma ne les accepte pas.
select cron.unschedule('purge-de-nuit');
drop function if exists public.purger_donnees(timestamptz);
delete from public.reports where user_id is null;
delete from public.ratings where user_id is null;
alter table public.ratings drop constraint ratings_user_id_fkey;
alter table public.ratings
  add constraint ratings_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;
alter table public.ratings alter column user_id set not null;
alter table public.ratings drop constraint ratings_recipe_user_key;
alter table public.ratings drop constraint ratings_pkey;
alter table public.ratings drop column id;
alter table public.ratings add primary key (recipe_id, user_id);
alter table public.reports drop constraint reports_check;
update public.reports set reporter_name = '(effacé)', reporter_email = 'efface@invalid.test'
 where kind = 'illegal' and contact_purged_at is not null;
alter table public.reports add constraint reports_check check (
  kind = 'error' or (reporter_name is not null and reporter_email is not null and good_faith and illegal_type is not null)
);
alter table public.reports drop column contact_purged_at, drop column tracking_code;
alter table public.reports drop constraint reports_user_id_fkey;
alter table public.reports
  add constraint reports_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;
alter table public.reports alter column user_id set not null;
-- signalements_relecture : reprendre la définition de 20261218090000_relecture.sql.
