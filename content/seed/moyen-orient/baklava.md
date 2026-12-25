---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: baklava
langue: fr
titre: Baklava aux pistaches
nom_origine:
  texte: Baklava
  langue: tr
region: moyen-orient
origine: [Turquie, Gaziantep]
type: dessert
statut: brouillon
accroche: Des couches de pâte filo croustillantes, des pistaches et un sirop léger au citron.
portions: 12
preparation_min: 45
cuisson_min: 40
niveau: moyen
prix: 3
materiel: [plat de 30 × 20 cm, casserole, pinceau, couteau bien aiguisé]
mots_cles: [baklava, Turquie, pistaches, pâte filo, sirop, dessert, Aïd, fête]

ingredients:
  - groupe: Le sirop
    liste:
      - { id: sucre, nom: sucre, quantite: 350, unite: g }
      - { id: eau, nom: eau, quantite: 30, unite: cl }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 0.5, unite: piece, regle: entier_ou_moitie }
  - groupe: Le baklava
    liste:
      - { id: pistache, nom: pistaches non salées, detail: hachées finement, quantite: 300, unite: g }
      - { id: pate-filo, nom: pâte filo, quantite: 375, unite: g }
      - { id: ghee, nom: ghee ou beurre clarifié, detail: fondu, quantite: 250, unite: g }

temps:
  - titre: Le sirop
    duree_min: 15
    etapes:
      - texte: Bouillir {sucre}, {eau} et le jus de {citron}, jusqu’à ce que le sirop colle un peu à la cuillère.
        duree_min: 12
        note: puis laisser refroidir
  - titre: Le montage
    duree_min: 30
    etapes:
      - texte: Couper {pate-filo} à la taille du plat et couvrir d’un torchon humide.
        duree_min: 3
      - texte: Empiler la moitié des feuilles en beurrant chacune avec {ghee}.
        duree_min: 10
      - texte: Étaler {pistache} en couche égale, sauf une poignée pour la fin.
        duree_min: 2
      - texte: Couvrir avec le reste des feuilles, beurrées une à une.
        duree_min: 10
      - texte: Couper en losanges jusqu’au fond et verser le reste du ghee.
        duree_min: 5
  - titre: La cuisson
    duree_min: 40
    etapes:
      - texte: Cuire au four à 180 °C, jusqu’à ce que le dessus soit bien doré et croustillant.
        duree_min: 35
      - texte: Verser le sirop froid sur le baklava brûlant, jusqu’à ce qu’il cesse de grésiller.
        duree_min: 2
        note: parsemer de pistaches
  - titre: Le repos
    duree_min: 180
    etapes:
      - texte: Laisser reposer sans couvrir, le temps que le sirop monte dans les couches.
        duree_min: 180

conservation:
  - 5 jours dans une boîte, à température ambiante.
  - 3 mois au congélateur.
  - "Pas au réfrigérateur : le beurre fige et la pâte ramollit."

si_ca_rate:
  - probleme: Le baklava est mou.
    solution: "L’un des deux doit être froid : sirop froid sur gâteau brûlant, jamais chaud sur chaud."
  - probleme: Les feuilles se cassent.
    solution: Décongelez la pâte une nuit au réfrigérateur et gardez-la couverte. Au milieu, les morceaux ne se voient pas.

remplacer:
  - de: pistaches
    vers: cerneaux de noix et cannelle
    ratio: "1:1"
    effet: Moins cher, façon Anatolie centrale ou Grèce. Contient des fruits à coque.
  - de: ghee
    vers: huile neutre
    ratio: "250 g pour 25 cl"
    effet: Sans lait, moins parfumé.

variantes:
  - nom: Au miel
    texte: Remplacez 100 g de sucre par du miel, à la grecque.
  - nom: À la fleur d’oranger
    texte: Ajoutez 1 c. à soupe d’eau de fleur d’oranger au sirop froid, à la libanaise.

conseils:
  - "Coupez avant de cuire : cuite, la pâte éclate sous le couteau."

sources:
  - titre: Antep-style pistachio baklava
    auteur: Somer Sivrioglu, SBS Food
    url: https://www.sbs.com.au/food/recipe/antep-style-pistachio-baklava/k1xbax1ot
    niveau: A
    consulte_le: 2026-12-25
  - titre: Turkish pistachio baklava
    auteur: Courtney Hill, Milk Street
    url: https://prod.177milkstreet.com/recipes/turkish-pistachio-baklava
    niveau: B
    consulte_le: 2026-12-25
  - titre: Règlement d’exécution (UE) no 1399/2013
    auteur: Commission européenne
    url: https://eur-lex.europa.eu/eli/reg_impl/2013/1399/oj/eng/pdf
    niveau: A
    consulte_le: 2026-12-25
---

Gaziantep, dans le sud-est de la Turquie, est la ville de la pistache et du baklava. L’Union européenne protège son nom, « Antep Baklavası », depuis décembre 2013.

Les sources s’accordent pour couper le baklava avant de le cuire et verser le sirop dès la sortie du four. Le chef Somer Sivrioglu prend 500 g de ghee ; cette fiche en met la moitié, sans perdre le croustillant.
