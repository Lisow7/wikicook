#!/usr/bin/env bash
# Restaure une sauvegarde (roles.sql, schema.sql, data.sql) dans une base
# locale vierge et temporaire, puis vérifie qu'elle contient des données.
# Usage : scripts/base/restaurer.sh <dossier_de_la_sauvegarde>
# Ne touche jamais à la base en ligne.
set -euo pipefail

SOURCE="$(cd "$1" && pwd)"
RACINE="$(cd "$(dirname "$0")/../.." && pwd)"
SUPABASE="$RACINE/node_modules/.bin/supabase"
for f in roles.sql schema.sql data.sql; do
  [ -s "$SOURCE/$f" ] || { echo "Fichier manquant ou vide : $f" >&2; exit 1; }
done

# Projet local vierge : la configuration du dépôt, sans aucune migration.
TRAVAIL="$(mktemp -d)"
trap '"$SUPABASE" stop --no-backup --workdir "$TRAVAIL" >/dev/null 2>&1 || true; rm -rf "$TRAVAIL"' EXIT
mkdir -p "$TRAVAIL/supabase"
sed 's/"project_id": "[^"]*"/"project_id": "restauration"/' \
  "$RACINE/supabase/config.jsonc" >"$TRAVAIL/supabase/config.jsonc"
# Les modèles d'e-mail sont lus au démarrage (content_path de config.jsonc).
cp -R "$RACINE/supabase/templates" "$TRAVAIL/supabase/templates"

debut=$(date +%s)
"$SUPABASE" db start --workdir "$TRAVAIL" >/dev/null 2>&1

# supabase_admin : seul rôle autorisé à écrire dans les schémas gérés par Supabase (auth, storage).
REQUETE=(docker exec -i supabase_db_restauration psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q)
PSQL=("${REQUETE[@]}" -o /dev/null)
"${PSQL[@]}" <"$SOURCE/roles.sql"
"${PSQL[@]}" <"$SOURCE/schema.sql"
{
  echo "SET session_replication_role = replica;"
  cat "$SOURCE/data.sql"
} | "${PSQL[@]}"

"${PSQL[@]}" -c "analyze;"
echo "Tables restaurées (schéma public) et nombre de lignes :"
"${REQUETE[@]}" -A -F ' : ' -t -c "select relname, n_live_tup from pg_stat_user_tables where schemaname = 'public' order by relname;"
tables=$("${REQUETE[@]}" -A -t -c "select count(*) from information_schema.tables where table_schema = 'public';")
echo "Restauration terminée en $(($(date +%s) - debut)) s : $tables table(s) dans public."
