---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: crepes
langue: fr
titre: Crêpes
nom_origine:
  texte: krampouezh
  langue: br
region: europe
origine: [France, Bretagne]
type: dessert
statut: brouillon
accroche: Une pâte simple, un temps de repos, une poêle bien chaude, et des crêpes fines qui se plient sans casser.
portions: 4
preparation_min: 10
cuisson_min: 30
niveau: facile
prix: 1
materiel: [saladier, fouet, poêle à crêpes ou crêpière, louche, spatule]
mots_cles: [crêpes, Bretagne, Chandeleur, goûter, dessert]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, detail: T45 ou T65, quantite: 250, unite: g }
      - { id: sucre, nom: sucre, quantite: 30, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee }
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: lait, nom: lait entier, quantite: 50, unite: cl }
      - { id: beurre-pate, lexique: beurre, nom: beurre fondu, quantite: 40, unite: g }
  - groupe: La cuisson
    liste:
      - { id: beurre-poele, lexique: beurre, nom: beurre, detail: pour graisser la poêle, quantite: 15, unite: g }

temps:
  - titre: La pâte
    duree_min: 70
    etapes:
      - texte: Mélanger {farine-de-ble}, {sucre} et {sel}, puis creuser un puits au centre.
        duree_min: 1
      - texte: Casser {oeuf} dans le puits avec un tiers de {lait}, puis fouetter du centre vers les bords, jusqu’à obtenir une pâte épaisse et lisse.
        duree_min: 3
      - texte: Verser le reste du lait peu à peu en fouettant, puis {beurre-pate}, jusqu’à ce que la pâte nappe la cuillère.
        duree_min: 3
      - texte: Couvrir et laisser reposer au réfrigérateur, jusqu’à ce que la pâte épaississe un peu.
        duree_min: 60
        note: 30 min si vous êtes pressé
  - titre: La cuisson
    duree_min: 30
    etapes:
      - texte: Chauffer la poêle à feu moyen-vif et la graisser avec {beurre-poele}, jusqu’à ce qu’une goutte de pâte grésille.
        duree_min: 2
        note: avec un papier absorbant
      - texte: Verser une petite louche de pâte en tournant la poêle, jusqu’à ce que les bords se décollent et dorent.
        duree_min: 1
      - texte: Retourner la crêpe, jusqu’à ce que l’autre face soit tachetée de doré.
        note: environ 30 secondes
      - texte: Cuire le reste de la pâte en empilant les crêpes.
        duree_min: 25
        note: regraisser toutes les deux ou trois crêpes

conservation:
  - 24 h au réfrigérateur pour la pâte, couverte. Fouettez-la avant usage.
  - 2 jours au réfrigérateur pour les crêpes, filmées.
  - 2 mois au congélateur pour les crêpes, séparées par du papier cuisson.
  - Pour réchauffer, quelques secondes dans une poêle chaude.

si_ca_rate:
  - probleme: La pâte a des grumeaux.
    solution: Filtrez-la, ou donnez un coup de mixeur plongeant.
  - probleme: La première crêpe est ratée.
    solution: "C’est normal : elle règle la chaleur et le beurre de la poêle."
  - probleme: Les crêpes sont épaisses et cassantes.
    solution: Ajoutez du lait, un peu à la fois, jusqu’à ce que la pâte coule comme une crème liquide.

remplacer:
  - de: lait entier
    vers: moitié lait, moitié eau
    ratio: "1:1"
    effet: Plus fines et plus légères.
  - de: beurre fondu
    vers: huile neutre
    ratio: "1:1"
    effet: Moins beurrées, un peu plus souples.

variantes:
  - nom: Parfumées
    texte: Un peu de vanille, de rhum, de cannelle ou d’eau de fleur d’oranger dans la pâte reposée.
  - nom: Garnitures
    texte: Sucre, confiture, miel, chocolat fondu ou caramel au beurre salé.
  - nom: Galettes de sarrasin
    texte: La version salée bretonne, à la farine de sarrasin, à l’eau et au sel. C’est une autre recette.

conseils:
  - Si la pâte ne grésille pas en touchant la poêle, attendez encore.

sources:
  - titre: Recette de la pâte à crêpes bretonne
    auteur: Morbihan Tourisme
    url: https://morbihan.com/decouvrir/gastronomie-bretonne/carnet-des-recettes/recette-de-la-pate-a-crepes/
    niveau: A
    consulte_le: 2026-12-17
  - titre: La meilleure recette de pâte à crêpes
    auteur: Rédaction Meilleur du Chef
    url: https://meilleurduchef.com/fr/dossier/pate-a-crepe.html
    niveau: B
    consulte_le: 2026-12-17
---

La crêpe de froment sucrée est typique du sud de la Bretagne ; celle de sarrasin, salée, l’a précédée. Une légende la fait naître d’une bouillie renversée sur une pierre brûlante. On l’associe aujourd’hui à la Chandeleur, le 2 février.

Les sources s’accordent sur la méthode, pas sur le nombre d’œufs ni sur la place du beurre. Cette fiche met du beurre fondu dans la pâte, pour des crêpes souples.
