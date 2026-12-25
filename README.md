# WikiCook

Des recettes du monde, expliquées simplement, avec leurs sources, et ce qu’on peut remplacer quand il
manque un ingrédient. Un wiki : tout le monde peut corriger une fiche.

**Le site : [wikicook.fr](https://wikicook.fr)** · sans publicité, sans pistage, pensé d’abord pour le téléphone.

- **Fiches recettes** : doses recalculées selon le nombre de personnes, étapes courtes, remplacements.
- **Mode cuisine** : une étape à la fois, minuteurs, lecture à voix haute, marche hors connexion.
- **Ma table** : régime et allergènes à éviter, gardés sur l’appareil et jamais envoyés.
- **Lexique** : ingrédients, gestes, techniques, avec leurs noms dans d’autres langues.

## Aider, avec ou sans code

| Vous voulez…                                   | Où                                                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Signaler une erreur dans une recette           | Le lien « Signaler » en bas de la fiche, sans compte                                          |
| Corriger une recette                           | Le lien « Modifier » en bas de la fiche                                                       |
| Signaler un bogue du site ou proposer une idée | [Ouvrir un ticket](../../issues/new/choose)                                                   |
| Écrire du code, traduire l’interface           | [CONTRIBUTING.md](CONTRIBUTING.md)                                                            |
| Signaler une faille de sécurité                | [En privé](../../security/advisories/new), jamais dans un ticket : [SECURITY.md](SECURITY.md) |

## Lancer le site chez vous

Il faut [Node.js 22](https://nodejs.org). Aucun compte ni aucune clé n’est nécessaire : sans base de
données, le site affiche les fiches du dossier `content/`.

```bash
npm ci --ignore-scripts
npm run dev      # http://localhost:3000/fr
```

La recherche, les comptes et les contributions demandent la base locale (Docker) : voir
[CONTRIBUTING.md](CONTRIBUTING.md#base-de-données).

## Comment c’est fait

Next.js et React, TypeScript strict, Supabase (Postgres), hébergé par Vercel. Les choix et leurs raisons
sont dans [DECISIONS.md](DECISIONS.md).

| Dossier     | Contenu                                                |
| ----------- | ------------------------------------------------------ |
| `content/`  | Premières fiches, lexique et pages fixes               |
| `src/`      | Le site (`src/lib/domain/` : les calculs, sans réseau) |
| `messages/` | Les textes de l’interface, en français et en anglais   |
| `supabase/` | La base : migrations, droits d’accès et leurs tests    |
| `e2e/`      | Les parcours joués dans un vrai navigateur             |

Les recettes se corrigent sur le site, et la base fait foi. Leur texte est copié chaque lundi dans la
branche [`copie-fiches`](../../tree/copie-fiches), un fichier par fiche, sans pseudo ni compte.

## Licences

- **Code** : [GNU AGPL 3.0](LICENSE). Vous pouvez l’utiliser, le modifier et le redistribuer. Si vous
  mettez en ligne une version modifiée, son code doit être publié sous la même licence.
- **Recettes, lexique et pages** (`content/`) : [CC BY-SA 4.0](content/LICENSE). Citez WikiCook et
  partagez dans les mêmes conditions. Les noms venus de Wikidata sont dans le domaine public (CC0).
- **Photos des plats** (`public/photos/`) : chacune garde la licence de son auteur, écrite dans
  `content/photos.yaml`.
- **Nom et logo** : « WikiCook » et son icône ne sont pas couverts par ces licences. Une version
  modifiée doit porter un autre nom et une autre icône.

## In English

WikiCook is a community wiki of world recipes: simple steps, cited sources, and substitutions when an
ingredient is missing. The interface exists in French and English; code comments and docs are in French.
Issues and pull requests in English are welcome. To run it: Node.js 22, then `npm ci --ignore-scripts` and
`npm run dev`. No account or key needed. Please report security issues [privately](../../security/advisories/new).
