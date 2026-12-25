-- « Ma semaine » : un genre de plus dans le carnet synchronisé (« semaine:moi »), rangé et réuni
-- comme les autres. Rien d'autre ne change : mêmes droits, mêmes limites.
alter table public.user_items drop constraint user_items_cle_check;
alter table public.user_items add constraint user_items_cle_check check (
  char_length(cle) <= 220
  and cle ~ '^(favori|collection|courses|coche|placard|libre|cuisine|table|encours|semaine):.+$'
);
