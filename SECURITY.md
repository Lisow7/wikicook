# Sécurité

## Signaler une faille

**N’ouvrez pas de ticket public.** Deux moyens, en français ou en anglais :

1. Sur GitHub : [signaler une faille en privé](../../security/advisories/new) (onglet Security).
2. Par e-mail : [contact@wikicook.fr](mailto:contact@wikicook.fr), objet « Sécurité ».

Indiquez la page ou la fonction concernée, les étapes pour reproduire et l’impact estimé.
Réponse sous 7 jours. Une faille confirmée est corrigée en priorité, puis publiée, avec votre nom si
vous le souhaitez. Il n’y a pas de prime.

## Chercher sans gêner personne

Testez d’abord **sur votre machine** : le site et sa base se lancent en local (voir `CONTRIBUTING.md`).
Sur wikicook.fr, utilisez seulement votre propre compte. Merci de ne pas :

- lire, modifier ou effacer les données de quelqu’un d’autre ;
- envoyer des requêtes en masse, tester un déni de service ou l’envoi d’e-mails à des tiers ;
- viser les services que nous utilisons (Vercel, Supabase, Cloudflare, Google, Discord, Resend).

Dans ces limites, votre recherche est la bienvenue.

## Version concernée

La version en ligne sur wikicook.fr (branche `main`) et la branche `dev`.

## Ce que le dépôt garantit

- Aucun secret dans le code ni dans l’historique : variables d’environnement seulement
  (`.env.example` liste les noms, sans valeurs), recherche de secrets à chaque envoi.
- Aucun accès à la base en ligne ni aucune sauvegarde ici : ils sont gérés à part, dans un dépôt privé.
- Droits d’accès écrits dans la base elle-même (RLS) et testés à chaque changement.
- Dépendances surveillées (Dependabot), auditées et installées sans leurs scripts ; elles viennent
  toutes du registre npm, avec leur empreinte.
- Actions GitHub épinglées par empreinte de commit ; jeton en lecture seule ; aucun secret disponible
  pour les tests, d’où que vienne la PR.

## En cas de fuite d’une clé

1. Révoquer la clé chez le fournisseur **avant tout**.
2. En créer une nouvelle et la mettre dans les variables d’environnement de l’hébergeur.
3. Ensuite seulement, nettoyer l’historique si besoin. Une clé publiée est compromise, même effacée.
