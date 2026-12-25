-- Retour arrière de 20261225150000_semaine.sql. Les semaines gardées avec un compte sont perdues ;
-- celles des appareils restent.
delete from public.user_items where cle like 'semaine:%';
alter table public.user_items drop constraint user_items_cle_check;
alter table public.user_items add constraint user_items_cle_check check (
  char_length(cle) <= 220
  and cle ~ '^(favori|collection|courses|coche|placard|libre|cuisine|table|encours):.+$'
);
