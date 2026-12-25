---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pizza-margherita
langue: fr
titre: Pizza margherita
region: mediterranee
origine: [Italie, Naples]
type: plat
statut: brouillon
accroche: Une pâte levée maison, de la tomate, de la mozzarella et du basilic, cuits au four le plus chaud possible.
portions: 4
preparation_min: 35
cuisson_min: 25
niveau: moyen
prix: 1
materiel: [grand saladier, plaque de four, papier cuisson]
mots_cles: [pizza, Naples, pâte à pizza, mozzarella, végétarien]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, detail: T45 ou T55, quantite: 500, unite: g }
      - { id: levure-de-boulanger, nom: levure de boulanger fraîche, quantite: 5, unite: g, regle: exact }
      - { id: eau, nom: eau, detail: tiède, quantite: 32, unite: cl }
      - { id: huile-pate, lexique: huile-d-olive, nom: huile d’olive, elision: true, quantite: 1, unite: c_soupe }
      - { id: sel-pate, lexique: sel, nom: sel fin, quantite: 10, unite: g }
  - groupe: La garniture
    liste:
      - { id: tomate, nom: tomates pelées en boîte, detail: égouttées et écrasées, quantite: 400, unite: g }
      - { id: sel, nom: sel, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: mozzarella, nom: mozzarella, detail: "égouttée, en morceaux", quantite: 300, unite: g }
      - { id: basilic, nom: feuille de basilic, pluriel: feuilles de basilic, quantite: 12, unite: piece }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 2, unite: c_soupe }

temps:
  - titre: La pâte
    duree_min: 200
    etapes:
      - texte: Délayer {levure-de-boulanger} dans {eau}, jusqu’à ce que la levure soit dissoute.
        duree_min: 3
      - texte: Ajouter {farine-de-ble} et {huile-pate}, puis {sel-pate}, et mélanger, jusqu’à ce qu’il ne reste plus de farine sèche.
        duree_min: 3
      - texte: Pétrir sur un plan fariné, jusqu’à ce que la pâte soit lisse et souple.
        duree_min: 10
      - texte: Couvrir et laisser lever dans un endroit tiède, jusqu’à ce que la pâte double de volume.
        duree_min: 120
      - texte: Diviser en quatre boules, couvrir et laisser reposer, jusqu’à ce que les boules soient gonflées et détendues.
        duree_min: 60
        note: préchauffer le four à 250 °C, plaque dedans, pendant les 30 dernières minutes
  - titre: La cuisson
    duree_min: 25
    etapes:
      - texte: Étaler chaque boule à la main sur du papier cuisson, du centre vers le bord.
        duree_min: 3
        note: sans écraser le bord
      - texte: Étaler {tomate}, puis saler avec {sel}, en laissant 2 cm de bord nu.
        duree_min: 2
      - texte: Glisser les pizzas sur la plaque brûlante et cuire à 250 °C, jusqu’à ce que le bord commence à dorer.
        duree_min: 6
        note: une ou deux à la fois
      - texte: Ajouter {mozzarella} et remettre au four, jusqu’à ce que le fromage fonde et que le bord soit doré.
        duree_min: 5
      - texte: Parsemer avec {basilic} et arroser avec {huile-d-olive} à la sortie du four.

conservation:
  - 2 jours au réfrigérateur pour la pâte crue, en boules couvertes.
  - 2 mois au congélateur pour la pâte crue, en boules.
  - Pour réchauffer une part, 5 min à la poêle, à feu doux et à couvert.

si_ca_rate:
  - probleme: La pâte se rétracte quand on l’étale.
    solution: Laissez-la reposer 10 min, couverte, puis recommencez.
  - probleme: Le dessous est pâle.
    solution: "La plaque n’était pas assez chaude : préchauffez-la au moins 30 min."
  - probleme: Le centre est mouillé.
    solution: Égouttez mieux la mozzarella et les tomates, et mettez-en moins.

remplacer:
  - de: levure de boulanger fraîche
    vers: levure de boulanger sèche
    ratio: "5 g pour 2 g"
    effet: Même résultat. Ce n’est pas de la levure chimique.
  - de: mozzarella
    vers: mozzarella di bufala
    ratio: "1:1"
    effet: "Plus de goût et plus d’eau : ajoutez-la à la fin."

variantes:
  - nom: Marinara
    texte: "Sans fromage : tomate, ail, origan et huile d’olive."
  - nom: Longue levée
    texte: Après le pétrissage, 24 h au réfrigérateur, puis 1 h à température ambiante. La pâte gagne en goût.

conseils:
  - "Un four de maison monte moins haut qu’un four à pizza : la plaque brûlante compense."

sources:
  - titre: "Tigna : la ricetta della pizza margherita fatta in casa"
    auteur: Massimo Bernardi, Dissapore
    url: https://www.dissapore.com/cucina/siccome-la-sola-cosa-che-conta-nella-vita-e-la-tigna-la-ricetta-della-pizza-margherita-fatta-in-casa/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pizza margherita, 24 ore di lievitazione
    auteur: Cuochinprogress, blog Giallo Zafferano
    url: https://blog.giallozafferano.it/cuochinprogress/pizza-margherita/
    niveau: C
    consulte_le: 2026-12-25
  - titre: Pizza Margherita may be fit for a queen, but was it really named after one ?
    auteur: Braden Phillips, National Geographic
    url: https://www.nationalgeographic.com/history/history-magazine/article/pizza-margherita-may-be-fit-for-a-queen-but-was-it-named-after-one
    niveau: A
    consulte_le: 2026-12-25
---

On raconte qu’elle fut créée à Naples en 1889 pour la reine Margherita. Les historiens en doutent : une pizza à la mozzarella, au basilic et à la tomate est déjà décrite en 1853.

Les sources s’accordent sur 500 g de farine et très peu de levure, pas sur l’eau, de 250 à 370 g, ni sur la levée, de 3 h à 24 h. Cette fiche choisit une pâte facile à étaler, levée dans la journée.
