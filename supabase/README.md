# Base de données (Supabase)

- `config.jsonc` : réglages de la base **locale** (Docker). Ils ne changent pas le projet en ligne.
- `migrations/` : chaque changement de schéma, en SQL, daté. On ne modifie jamais une migration déjà fusionnée : on en écrit une nouvelle.
- `retours/` : pour chaque migration, le SQL qui l’annule. Il n’est jamais appliqué automatiquement.
- `seed.sql` : données générées pour la base locale. Jamais de données réelles.

Voir la section « Base de données » de `CONTRIBUTING.md`.

## Base en ligne et sauvegardes

Les migrations arrivées sur `main` sont appliquées à la base en ligne depuis un dépôt privé séparé, après
une sauvegarde chiffrée dont la restauration est testée (`scripts/base/restaurer.sh`). Ce dépôt-ci ne
contient ni accès à la base, ni sauvegarde.
