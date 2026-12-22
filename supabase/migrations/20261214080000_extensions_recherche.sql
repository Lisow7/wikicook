-- Recherche en français : ignorer les accents (unaccent)
-- et tolérer les fautes de frappe (pg_trgm).
-- Les extensions vont dans le schéma « extensions », jamais dans « public ».

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;
