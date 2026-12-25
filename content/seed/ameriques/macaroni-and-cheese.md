---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: macaroni-and-cheese
langue: fr
titre: Macaroni and cheese
region: ameriques
origine: [États-Unis]
type: plat
statut: brouillon
accroche: Des macaronis dans une sauce au cheddar, gratinés au four jusqu’à ce que le dessus croustille.
portions: 6
preparation_min: 20
cuisson_min: 40
niveau: facile
prix: 1
materiel: [grande casserole, casserole, fouet, plat à gratin]
mots_cles: [mac and cheese, macaroni, cheddar, gratin, pâtes, États-Unis, végétarien, enfants]

ingredients:
  - groupe: Les pâtes
    liste:
      - { id: macaroni, nom: macaronis, quantite: 400, unite: g }
      - { id: sel, nom: sel, detail: pour l’eau, quantite: 1, unite: c_soupe }
  - groupe: La sauce
    liste:
      - { id: beurre, nom: beurre, quantite: 60, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 60, unite: g }
      - { id: lait, nom: lait entier, quantite: 90, unite: cl }
      - { id: moutarde, nom: moutarde de Dijon, quantite: 1, unite: c_soupe }
      - { id: muscade, nom: noix de muscade râpée, quantite: 2, unite: pincee }
      - { id: piment-de-cayenne, nom: piment de Cayenne, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: sel-sauce, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: cheddar, nom: cheddar affiné, detail: râpé, quantite: 350, unite: g }
  - groupe: Le dessus
    liste:
      - { id: chapelure, nom: chapelure, quantite: 30, unite: g }
      - { id: beurre-dessus, lexique: beurre, nom: beurre, detail: fondu, quantite: 20, unite: g }

temps:
  - titre: Les pâtes et la sauce
    duree_min: 25
    etapes:
      - texte: Cuire {macaroni} dans l’eau bouillante avec {sel}, 2 min de moins que le paquet, jusqu’à ce que le centre soit encore ferme.
        duree_min: 8
        note: puis égoutter
      - texte: Faire fondre {beurre}, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange mousse et blondisse.
        duree_min: 3
      - texte: Verser {lait} peu à peu en fouettant, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 8
      - texte: Ajouter hors du feu {moutarde}, {muscade}, {piment-de-cayenne}, {sel-sauce} et {cheddar}, sauf une poignée pour le dessus, jusqu’à ce que le fromage soit fondu.
        duree_min: 3
  - titre: Le four
    duree_min: 35
    etapes:
      - texte: Mélanger les pâtes et la sauce dans le plat, puis couvrir avec le reste du fromage, {chapelure} et {beurre-dessus}.
        duree_min: 2
      - texte: Cuire au four à 180 °C, jusqu’à ce que la sauce bouillonne et que le dessus soit doré.
        duree_min: 25
      - texte: Laisser reposer, jusqu’à ce que la sauce épaississe un peu.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, couvert.
  - 2 mois au congélateur, avant le four.
  - Pour réchauffer, 20 min au four à 160 °C avec un peu de lait, couvert.

si_ca_rate:
  - probleme: La sauce fait des grains.
    solution: "Le fromage a bouilli : ajoutez-le toujours hors du feu, en plusieurs fois."
  - probleme: Le gratin est sec.
    solution: "Les pâtes boivent la sauce au four : elle doit sembler trop liquide au départ."

remplacer:
  - de: cheddar
    vers: gruyère ou comté
    ratio: "1:1"
    effet: Goût de noisette, façon gratin français.
  - de: lait
    vers: lait d’avoine nature
    ratio: "1:1"
    effet: Un peu plus sucré. Le plat contient encore du lait, et l’avoine du gluten.
  - de: chapelure
    vers: crackers écrasés
    ratio: "1:1"
    effet: Plus croustillant. Contiennent du blé.

variantes:
  - nom: Sans four
    texte: "Servez dès que la sauce enrobe les pâtes : prêt en 25 min."
  - nom: Au bacon
    texte: Ajoutez 150 g de lardons grillés à la sauce.

conseils:
  - "Râpez le fromage vous-même : celui en sachet contient de la fécule et fond moins bien."

sources:
  - titre: Baked macaroni and cheese
    auteur: National Museum of African American History and Culture
    url: https://nmaahc.si.edu/sites/default/files/downloads/resources/recipes_macncheese.pdf
    niveau: A
    consulte_le: 2026-12-25
  - titre: The enslaved man who popularised mac and cheese
    auteur: Lynn Brown, BBC, America’s Black Holocaust Museum
    url: https://www.abhmuseum.org/the-enslaved-man-who-popularised-mac-and-cheese/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Macaroni
    auteur: Thomas Jefferson Encyclopedia, Monticello
    url: https://www.monticello.org/encyclopedia/macaroni
    niveau: A
    consulte_le: 2026-12-25
---

On lit souvent que Thomas Jefferson a inventé le plat : c’est faux. Les pâtes au fromage étaient déjà connues en France et en Angleterre. À Monticello, ce sont des cuisiniers réduits en esclavage qui les préparaient, dont James Hemings, formé à Paris.

Le gratin est devenu un plat de fête des familles afro-américaines. La recette du musée mêle lait et crème légère ; cette fiche garde le lait seul et ajoute une croûte de chapelure.
