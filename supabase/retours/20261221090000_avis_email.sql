-- Retour arrière de 20261221090000_avis_email.sql : les choix d'e-mails sont perdus.
drop function if exists public.avis_proposition(uuid);
drop function if exists public.avis_signalement(uuid);
drop function if exists public.se_desabonner(uuid, text);
drop index if exists public.profiles_avis_jeton_key;
alter table public.profiles
  drop column if exists avis_jeton,
  drop column if exists avis_modifications,
  drop column if exists avis_signalement;
