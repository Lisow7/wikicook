# Fiches d’amorçage et lexique

Les premières fiches du site (SPEC § 6.4). Une fiche = un fichier
`seed/<région>/<adresse>.md` : un en-tête YAML, puis l’histoire du plat en paragraphes de texte simple.

- **Vérifiées en CI** (`npm run check:contenu`) : format, cohérence et typographie française.
- **Importées en base** quand elles arrivent sur `main` (`npm run -s contenu:sql`).
  Un import ne crée une nouvelle version que si la fiche a changé.
- **Une fiche modifiée sur le site** n’est plus pilotée par son fichier : la base fait foi, et les
  corrections passent par « Modifier ». Les autres se corrigent ici.
- **Licence** : [CC BY-SA 4.0](LICENSE), comme sur le site.

## Ce qui n’est pas évident

- **Statut** : `brouillon` ou `a_relire`. « Vérifiée » demande une relecture par une autre personne,
  qui se fait sur le site : une fiche d’amorçage ne peut pas l’être (CA14.1).
- **Ingrédients** : chacun a un `id`. Unités : `g`, `kg`, `ml`, `cl`, `l`, `c_cafe`, `c_soupe`,
  `piece` (avec `pluriel`) et `pincee`.
- **Règle de calcul** (`regle`, portions) : `cuisine` par défaut ; `entier_ou_moitie` pour les œufs,
  oignons et gousses ; `exact` pour les levures ; `a_gouter` pour le sel, le piment et les épices fortes.
- **Étapes** : une action, verbe à l’infinitif en tête, repère sensoriel à la fin
  (« jusqu’à ce que… »). Les doses s’écrivent `{id}` et sont recalculées selon la table :
  `Rincer {toor-dal} à l’eau froide` devient « Rincer **200 g de toor dal** à l’eau froide ».
  Pas d’adjectif accordé juste après une dose (il ne suivrait pas le pluriel).
  Le repère termine la phrase : il s’affiche sur sa propre ligne. Un geste court qui vient après
  (« puis égoutter ») va dans `note`. Viser 20 mots, une seule phrase.
- **Conservation** : commencer par la durée (« 3 jours au réfrigérateur, sans le pain. ») : elle
  devient une étiquette.
- **« de » ou « d’ »** devant le nom est déduit de la première lettre ; `elision: true` pour un h muet.
- **Sources** : `https` seulement, niveau A, B ou C (CA14.2) et date de consultation.
- **Typographie** : apostrophe ’, guillemets « » avec espaces insécables, espace insécable avant
  `: ; ! ?` et entre un nombre et son unité (`8 min`).
- **Lien vers le lexique** : chaque ingrédient renvoie vers un mot de `lexique/`. Par défaut, son `id` ;
  sinon le champ `lexique` (`ghee-tadka` → `lexique: ghee`). La CI refuse un ingrédient sans mot.
- **Jamais de texte copié** : on réécrit et on cite.
- **Dessin du plat** : une recette de `scripts/dessins/plats/<région>.mts`, d’après ses vrais ingrédients, puis
  `npm run dessins -- <adresse>`. Sans dessin, la recette montre l’assiette vide et passe en dernier sur le plateau.

## Les photos

Une recette montre son dessin, ou une vraie photo si `photos.yaml` en donne une. Une photo :

- vient de [Wikimedia Commons](https://commons.wikimedia.org), sous licence libre (CC0, domaine public,
  CC BY ou CC BY-SA), avec son auteur, son titre et sa licence. Jamais une image fabriquée par ordinateur.
- **montre la recette de la fiche** : si on y voit un ingrédient que la fiche n’a pas, elle est écartée.
  Une personne allergique regarde aussi l’image. Seule exception, ce qui est posé
  dessus ou à côté et sans surprise : une herbe, une épice, une garniture que la fiche cite déjà ou qui
  n’apporte aucun allergène nouveau (un quartier de citron, une olive). `en_plus` la nomme, et la page
  l’écrit sous la photo.
- montre le plat tel qu’on le cuisine ici : lire aussi la page de la photo sur Commons (une version vegan
  ou un autre morceau de viande ne se voient pas toujours).
- a un texte `alt` qui dit ce que l’on voit, en français et en anglais.

Mettre l’original dans un dossier à part, nommé `<recette>.jpg`, ajouter l’entrée, puis
`npm run photos -- <dossier>` : l’image est recadrée en 4:3 autour de `centre` (plus serré avec `zoom`,
par exemple `1.3`), allégée, et rangée dans `public/photos/`.

## Les soucis

`soucis.yaml` : les douze soucis de « Sauver mon plat », en français et en anglais. Chacun a sa page et
sert aussi dans le mode cuisine (« Ça tourne mal ? »).

- **Trois phrases** : `maintenant` (le geste à faire la casserole à la main), `sinon`, `ensuite`. Courtes,
  un verbe en tête. `a_savoir` seulement pour une idée reçue ou un danger.
- **Un conseil général a sa source**, relue avant d’être écrite ; on ne copie pas sa phrase.
- `recettes` : les mots qui rangent ici un « Si ça rate » de recette, écrits sans accent ni apostrophe
  (« s effondre »). `recherche` : ce que l’on tape pour arriver ici, dans les deux langues.
- La casserole est dans `scripts/dessins/soucis.mts`, puis `npm run dessins`.

## Traductions anglaises

`traductions/en/recettes/<région>/<adresse>.yaml` et `traductions/en/lexique/<adresse>.yaml` : chaque
texte français (`fr`) suivi de sa traduction (`en`). Doses, durées, ordre des étapes et allergènes ne
sont pas recopiés : ils viennent toujours du français.

- **Tout ou rien** : si un seul texte français a changé, la page anglaise revient en entier au français,
  avec un bandeau, jusqu’à la mise à jour de la traduction. Changer un texte ici oblige donc à changer
  sa traduction (`npm test` dit lesquelles manquent ou sont en trop).
- **Anglais britannique** : « fresh coriander », « aubergine », « tbsp » et « tsp » ; g, ml et °C gardés.
  Un verbe à l’impératif en tête, le repère à la fin (« … until the onion is translucent »).
- **Étiquettes** : le site lit aussi l’anglais (« 3 days in the fridge », « From July to September. »).
  Un test compare avec le français.
- **Autres noms** : une traduction vide (`en: ""`) retire un nom qui n’a pas de sens en anglais.
- Jamais « gluten-free » comme promesse, jamais un conseil de sécurité adouci ou ajouté.
- **Statut** : `a_relire`. Une traduction ne porte jamais le tampon « Vérifiée » du français.

## Lexique

Un mot = un fichier `lexique/<catégorie>/<adresse>.yaml`, affiché à `/fr/lexique/<adresse>`.
Catégories : `ingredients`, `fruits-et-legumes`, `herbes-et-epices` (ces trois-là sont des
ingrédients), `materiel`, `vocabulaire-et-gestes`, `techniques`, `plats`.

- **Autres noms** : `autres_noms` à la main (avec une `precision` : « hindi », « Québec »).
  Les noms et traductions de Wikidata (`wikidata: Q…`) sont copiés dans `lexique/wikidata.json`
  par `npm run contenu:wikidata` (licence CC0), à relancer après l’ajout d’un mot.
- **Ingrédients** : `vegetarien` et `vegan` obligatoires ; `allergenes` parmi les 14 de l’UE
  (`contient`, `peut_contenir` pour les traces du commerce ; si la plupart des produits du commerce
  contiennent l’allergène, il va dans `contient`, avec une `note` sur les exceptions) ; `placard: true` pour le placard de base
  (sel, poivre, huile, sucre, farine, eau), jamais compté comme manquant.
- **Remplacer** : du plus fidèle au moins fidèle. `par` = les mots qu’il faut avoir (sert à
  « avec ce que j’ai » : un ingrédient remplaçable par ce qu’on a compte comme présent) ;
  `omettre: true` pour « ne rien mettre » ; `pour` et `ratio` pour la dose ; `effet` sur le goût ou la cuisson.
- **Statut** : `brouillon` tant que le Chef et une source ne l’ont pas relu.
