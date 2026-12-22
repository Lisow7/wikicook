---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: dal-tadka
langue: fr
titre: Dal tadka
nom_origine:
  texte: दाल तड़का
  transcription: dāl taṛkā
  langue: hi
region: asie-du-sud
origine: [Inde, Pendjab]
type: plat
statut: brouillon
accroche: Des lentilles fondantes, relevées au dernier moment d’un ghee brûlant aux épices.
portions: 4
preparation_min: 15
cuisson_min: 40
niveau: facile
prix: 1
materiel: [autocuiseur ou casserole, sauteuse, petite poêle, fouet]
mots_cles: [dal, lentilles, tadka, végétarien, Pendjab]

ingredients:
  - groupe: Les lentilles
    liste:
      - { id: toor-dal, nom: toor dal, detail: pois d’Angole décortiqués, quantite: 200, unite: g }
      - { id: eau, nom: eau, quantite: 750, unite: ml }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: ghee-masala, lexique: ghee, nom: ghee, quantite: 1, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: "moyen, ciselé", quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tomates, lexique: tomate, nom: tomate, pluriel: tomates, detail: concassées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: environ 2 cm, quantite: 10, unite: g }
      - { id: ail-masala, lexique: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: piment-vert, nom: piment vert, pluriel: piments verts, quantite: 1, unite: piece, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: garam-masala, nom: garam masala, quantite: 0.5, unite: c_cafe }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 2, unite: c_soupe }
  - groupe: Le tadka
    liste:
      - { id: ghee-tadka, lexique: ghee, nom: ghee, quantite: 2, unite: c_soupe }
      - { id: cumin, nom: cumin en graines, quantite: 1, unite: c_cafe }
      - { id: ail-tadka, lexique: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: piments-seches, lexique: piment-rouge-seche, nom: piment rouge séché, pluriel: piments rouges séchés, quantite: 2, unite: piece, regle: a_gouter }
      - { id: asa-foetida, nom: asa-fœtida, detail: hing, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: piment-cachemire, lexique: piment-du-cachemire, nom: piment du Cachemire en poudre, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: fenugrec, nom: feuilles de fenugrec séchées, detail: kasuri methi, quantite: 1, unite: c_cafe, facultatif: true }

temps:
  - titre: Les lentilles
    duree_min: 45
    etapes:
      - texte: Rincer {toor-dal} à l’eau froide, jusqu’à ce que l’eau soit presque claire.
        duree_min: 2
      - texte: Cuire à couvert avec {eau} et {curcuma}, jusqu’à ce que les lentilles s’écrasent à la cuillère.
        duree_min: 40
        note: en casserole · 8 min en autocuiseur
      - texte: Écraser au fouet, jusqu’à ce que le dal soit crémeux, avec quelques morceaux.
        duree_min: 1
  - titre: Le masala
    duree_min: 15
    etapes:
      - texte: Faire suer {oignon} avec {ghee-masala} dans la sauteuse, jusqu’à ce que l’oignon soit translucide.
        duree_min: 4
        note: feu moyen · pendant la cuisson des lentilles
      - texte: Ajouter {gingembre}, {ail-masala} et {piment-vert}, écrasés ensemble, jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Ajouter {tomates} et {sel}, puis couvrir, jusqu’à ce que les tomates fondent.
        duree_min: 7
      - texte: Ajouter les lentilles et un peu d’eau chaude, puis laisser mijoter, jusqu’à ce que le dal nappe la cuillère.
        duree_min: 5
      - texte: Couper le feu, puis ajouter {garam-masala} et {coriandre}.
  - titre: Le tadka
    duree_min: 3
    etapes:
      - texte: Chauffer {ghee-tadka} dans la petite poêle, puis y jeter {cumin}, jusqu’à ce que les graines crépitent.
        note: quelques secondes
      - texte: Ajouter {ail-tadka} et {piments-seches}, jusqu’à ce que l’ail soit blond, pas brun.
        duree_min: 1
      - texte: Couper le feu, puis ajouter {asa-foetida}, {piment-cachemire} et {fenugrec}, jusqu’à ce que le ghee rougisse.
      - texte: Verser aussitôt sur le dal, jusqu’à ce que ça grésille.
        note: à servir avec du riz ou des chapatis

conservation:
  - 3 jours au réfrigérateur, dans une boîte fermée, une fois refroidi.
  - 3 mois au congélateur, sans le tadka.
  - Pour réchauffer, un peu d’eau, un feu doux et un tadka frais.

si_ca_rate:
  - probleme: Les lentilles restent dures.
    solution: Prolongez avec de l’eau chaude. La prochaine fois, trempez-les 30 min.
  - probleme: Le dal est trop épais.
    solution: Ajoutez de l’eau chaude, une cuillère à la fois.
  - probleme: L’ail du tadka a bruni.
    solution: Il sera amer. Refaites le tadka, 2 min suffisent.

remplacer:
  - de: toor dal
    vers: lentilles corail
    ratio: "1:1"
    effet: Cuites en 15 min, plus fondantes.
  - de: ghee
    vers: huile neutre ou huile de coco
    ratio: "1:1"
    effet: Version végane, moins beurrée.
  - de: asa-fœtida
    vers: 1 gousse d’ail en plus
    effet: Goût proche, moins soufré.
  - de: piment du Cachemire
    vers: paprika doux et une pointe de piment de Cayenne
    effet: Couleur et chaleur proches.

variantes:
  - nom: Dal tadka « dhaba »
    texte: Fumé au charbon de bois juste avant de servir, comme au bord des routes du Pendjab.
  - nom: Deux lentilles
    texte: Moitié toor dal, moitié lentilles corail. Plus rapide.
  - nom: Dal fry
    texte: Le tadka est mélangé au dal au lieu d’être versé dessus.

conseils:
  - L’asa-fœtida contient souvent de la farine de blé. Pour éviter le gluten, choisissez un hing certifié sans gluten.

sources:
  - titre: Restaurant style dal tadka
    auteur: Dassana Amit, Dassana’s Veg Recipes
    url: https://www.vegrecipesofindia.com/restaurant-style-dal-tadka/
    niveau: C
    consulte_le: 2026-12-12
  - titre: Dal tadka
    auteur: Manali Singh, Cook With Manali
    url: https://cookwithmanali.com/dal-tadka/
    niveau: C
    consulte_le: 2026-12-12
  - titre: Punjabi dal tadka
    auteur: Tarla Dalal
    url: https://www.tarladalal.com/dal-tadka-punjabi-dal-tadka-30903r
    niveau: B
    consulte_le: 2026-12-12
---

Le dal est le plat de lentilles du quotidien dans le nord de l’Inde. Le « tadka » le signe : des épices saisies dans une matière grasse brûlante, versées sur le plat au dernier moment.

Les sources s’accordent sur la base, pas sur l’oignon et la tomate, cuits avec les lentilles ou en masala à part. Cette fiche retient le masala à part, plus savoureux.
