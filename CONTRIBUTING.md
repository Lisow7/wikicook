# Contribuer

Merci de vouloir aider. Pour **corriger une recette**, pas besoin de code : utilisez « Modifier » ou
« Signaler » en bas de la fiche, sur [wikicook.fr](https://wikicook.fr). Ce guide concerne le code, la
traduction de l’interface et la documentation. Participer, c’est accepter le
[code de conduite](CODE_OF_CONDUCT.md).

Vous pouvez écrire en français ou en anglais.

## Votre première contribution

1. **Choisissez un sujet** : un ticket ouvert, ou [ouvrez-en un](../../issues/new/choose) pour en parler
   d’abord. Une petite correction (faute, lien, bogue évident) peut arriver directement en pull request.
2. **Copiez le dépôt** (« Fork »), puis créez une branche depuis `dev` : `fix/…`, `feat/…` ou `docs/…`.
3. **Installez et lancez** : `npm ci --ignore-scripts`, puis `npm run dev`. Aucune clé n’est nécessaire.
4. **Vérifiez** : `npm run check`.
5. **Ouvrez une pull request vers `dev`** (pas vers `main`), en remplissant le modèle.

Les tests automatiques d’une PR venue de l’extérieur démarrent après un accord manuel : c’est une
protection du projet, pas un avis sur votre travail. Réponse sous une semaine, en général.

**Avant de coder un écran ou un composant**, attendez un accord sur le ticket. Chaque écran a une
maquette validée (une « planche ») : sans elle, la PR ne pourra pas être fusionnée, même bien faite.

**Licence** : en proposant du code, vous acceptez qu’il soit publié sous [AGPL 3.0](LICENSE) ; pour le
contenu (`content/`), sous [CC BY-SA 4.0](content/LICENSE). Vous restez auteur de votre travail.

## Vocabulaire

Dans le code et `DECISIONS.md`, « SPEC », « CA3.2 », « jalon 4 » ou « planche J5 » désignent les
documents de conception du projet, qui ne sont pas dans ce dépôt. Ils disent d’où vient une règle ; le
code et ce guide suffisent pour contribuer. Si une règle n’est pas claire, demandez dans le ticket.

La documentation de Next.js correspondant à la version installée est dans
`node_modules/next/dist/docs/` : s’y référer plutôt qu’à des souvenirs d’anciennes versions.

## Commandes

| But                         | Commande                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| Développer                  | `npm run dev`                                                                                  |
| Tout vérifier (comme la CI) | `npm run check`                                                                                |
| Tests unitaires             | `npm test` (couverture : `npm run test:coverage`, 90 % minimum sur `src/lib/domain`)           |
| Parcours e2e                | `npm run build && npm run test:e2e` (avec votre Chrome : `CHROME_PATH=/usr/bin/google-chrome`) |
| Fiches d’amorçage           | `npm run check:contenu` (format et typographie) ; voir `content/README.md`                     |
| Types                       | `npm run typecheck` (lance `next typegen` avant `tsc`)                                         |
| Vitesse et accessibilité    | `npm run build && npx lhci autorun` (budgets dans `lighthouserc.json`)                         |
| Base locale (Docker)        | `npm run db:start`, `npm run db:reset`, `npm run db:lint`, `npm run db:stop`                   |

## Règles non évidentes

- **Mobile d'abord** : chaque écran est fait et testé à 390 px avant la tablette et l'ordinateur.
- **Le nom du site** n'est écrit que dans `src/config/site.ts` et les fichiers de traduction.
  Aucun nom de table, dossier ou variable ne contient « wikicook ».
- **Couleurs, espacements, arrondis** : seulement via `src/styles/tokens.css`. Jamais de couleur en dur.
- **Composants** : ceux du système de design (`src/components` : Bouton, Puce, Champ, Onglets, Ligne),
  visibles sur `/fr/composants` dans les aperçus (jamais en production). Un seul bouton « principal » par écran.
  Un nouveau composant arrive avec ses tests de parcours (clavier, lecteur d'écran, axe clair et sombre).
  Cibles de 44 px au moins, états annoncés. Pas de composant ni d'écran sans planche validée.
- **Textes** : tous dans `messages/fr.json` et `messages/en.json`, mêmes clés (vérifié en CI).
  Typographie française vérifiée en CI : apostrophe ’, espace fine insécable avant ? ! : ;
- **Calculs métier** dans `src/lib/domain/` : fonctions pures, sans réseau, testées à 90 % ou plus.
- **Sécurité** :
  - jamais `dangerouslySetInnerHTML` (règle ESLint), car la CSP publique autorise les scripts en ligne ;
  - toute entrée validée par Zod côté serveur ;
  - accès aux données seulement côté serveur (`server-only`) ; ré-autoriser dans chaque Server Action ;
  - aucun secret dans `NEXT_PUBLIC_*` ni dans le dépôt ; voir `.env.example`.
- **Erreurs (Sentry)** : réglages dans `src/lib/observabilite/sentry.ts`. Ne jamais y ajouter de donnée
  personnelle ni activer l'enregistrement de session.
- **Domaine extérieur** ajouté à la CSP (`next.config.ts`) : le justifier dans `DECISIONS.md`.
- **Branches** :
  - `main` = ce qui est en ligne. On n'y travaille jamais directement.
  - `dev` = le travail en cours, intégré et testé.
  - Une branche par tâche, créée depuis `dev` (`feat/…`, `fix/…`, `chore/…`), fusionnée dans `dev` par PR avec CI verte.
  - Mise en ligne = une PR `dev` → `main` (la CI refuse toute autre source vers `main`).
- **Dépôt propre** : aucun secret, aucune donnée personnelle, aucune sauvegarde ni export dans git
  (`.gitignore` + gitleaks en CI). En cas de fuite : révoquer la clé d'abord, nettoyer ensuite.
- **Définition de « fini »** : tests, CI verte, relu, vu sur un vrai téléphone, clair et sombre,
  textes traduits, accessibilité et référencement vérifiés.

## Base de données

- **Toute modification du schéma est une migration** dans `supabase/migrations/`, jamais une modification
  à la main dans le tableau de bord Supabase. Nom : `AAAAMMJJHHMMSS_ce_que_ca_fait.sql`.
- **Une migration fusionnée ne se modifie plus** : on en écrit une nouvelle.
- **Chaque migration a son retour arrière** dans `supabase/retours/` (même nom). Il n'est jamais appliqué
  automatiquement.
- **Sur chaque PR**, la CI applique toutes les migrations à une base jetable, puis lance `db lint` et les
  contrôles de sécurité Supabase (tables sans RLS, etc.).
- **La base en ligne** est mise à jour, et sauvegardée, depuis un dépôt privé séparé, à partir de `main`.
  Aucun accès à cette base n'existe ici.
- **RLS activée sur chaque table**, avec ses règles écrites dans la même migration.
- **Données de test** : générées, dans `supabase/seed.sql`. Jamais de données de production en local.
- **Essayer la recherche et les comptes en local** : `npx supabase start`, puis
  `npm run -s contenu:sql | psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -v ON_ERROR_STOP=1 -q`,
  et recopier dans `.env.local` l'adresse et la clé publique données par `npx supabase status`.

## Accessibilité et référencement

Ces deux sujets font partie de « fini » : ils se vérifient sur chaque page, pas à la fin.

- **Accessibilité : WCAG 2.2 niveau AA**, en clair et en sombre.
  - HTML sémantique d'abord, ARIA seulement si nécessaire (motifs du guide APG pour onglets et accordéons).
  - Tout se fait au clavier, avec un focus visible et jamais caché par une barre collante.
  - Cibles tactiles de 44 px, contrastes vérifiés (4,5:1 pour le texte).
  - Minuteurs et messages annoncés par `aria-live`, jamais par un son ou une couleur seuls.
  - `lang` juste sur la page et sur les noms de plats étrangers.
  - Parcours principal essayé avec VoiceOver (iPhone) et TalkBack (Android).
  - Une page « Accessibilité » (déclaration volontaire) dans le pied du site.
- **Référencement (Google, Bing, assistants IA)** :
  - Pages rendues côté serveur ; `title`, meta description et `h1` uniques par page.
  - URL lisibles et stables, une adresse par contenu (`rel="canonical"`), `hreflang` FR ↔ EN.
  - JSON-LD généré, jamais écrit à la main : `WebSite` (accueil), `Recipe`, `BreadcrumbList`, `ItemList`.
    Il décrit exactement ce que la page montre.
  - `sitemap.xml` avec la vraie date de modification, `robots.txt` par famille de robots
    (recherche, action d'un utilisateur, entraînement : voir DECISIONS.md).
  - `noindex` sur les brouillons, les fiches « à relire », la recherche interne et les pages de compte.
  - Liens ajoutés par les contributeurs en `rel="nofollow ugc"`.
  - Pas de `llms.txt` ni de balisage « spécial IA » : Google les ignore ; ce qui compte, ce sont des
    fiches originales, sourcées et à jour.
- **En CI** : axe sur chaque modèle de page (clair et sombre), Lighthouse (accessibilité 100, SEO ≥ 95,
  performance ≥ 90 sur téléphone simulé), validation du JSON-LD et des balises de chaque modèle de page.

## Habitudes Git

- **Messages de commit** au format [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/),
  en français : `feat(recette): recalcul des portions`, `fix(recherche): …`, `docs: …`, `chore: …`,
  `test: …`, `ci: …`, `refactor: …`. Une idée par commit ; le corps explique le pourquoi.
- **Petites PR** (une tâche, idéalement moins de 400 lignes), modèle de PR rempli. Le titre suit le même
  format (vérifié en CI) : il devient le message du commit fusionné.
- **Tickets** : formulaires « Bogue » et « Idée » ; jamais de secret ni de donnée personnelle dedans.
- **Fusion** dans `dev` par « Squash and merge » (un commit propre par tâche) ; `dev` → `main` par
  « Merge commit » pour garder la trace de chaque mise en ligne. Supprimer la branche après fusion.
- **Jamais** de `push --force` sur `dev` ou `main` ; jamais de commit direct dessus.
- **Avant de pousser** : `npm run check`. Relire son propre diff (`git diff --staged`) avant chaque commit.
- **Dépendances** : `npm ci` (jamais `npm install` en CI), lockfile toujours commité, une nouvelle
  dépendance se justifie (taille, maintenance, licence) et s'installe avec `--ignore-scripts` si possible.
- **Mise en ligne** (mainteneur) : PR `dev` → `main`, CI verte, aperçu vérifié sur téléphone.

## Relire du code

Conception, fonctionnement, complexité, tests (échoueraient-ils si le code cassait ?), noms, commentaires
(le pourquoi, pas le quoi), documentation, sécurité. Lire chaque ligne, regarder le contexte autour du diff,
refuser ce qui dégrade la santé du code. Les remarques de goût sont préfixées « Détail : » et ne bloquent pas.
