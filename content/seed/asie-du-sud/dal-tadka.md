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
      - texte: Rincer {toor-dal} à l’eau froide en les frottant entre les doigts, jusqu’à ce que l’eau soit presque claire.
        duree_min: 2
      - texte: Cuire les lentilles à couvert avec {eau} et {curcuma}, jusqu’à ce qu’elles s’écrasent sans effort sous la cuillère.
        duree_min: 40
        note: en casserole · 8 min en autocuiseur
      - texte: Écraser grossièrement au fouet, jusqu’à ce que le dal soit crémeux, avec encore quelques morceaux.
        duree_min: 1
  - titre: Le masala
    duree_min: 15
    etapes:
      - texte: Chauffer {ghee-masala} dans la sauteuse pendant la cuisson des lentilles, puis y faire suer {oignon} à feu moyen, jusqu’à ce que l’oignon soit translucide, sans coloration.
        duree_min: 4
      - texte: Ajouter {gingembre}, {ail-masala} et {piment-vert}, écrasés ensemble, puis remuer jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Ajouter {tomates} et {sel}, puis couvrir, jusqu’à ce que les tomates fondent en sauce.
        duree_min: 7
      - texte: Verser les lentilles dans la sauteuse, détendre avec un peu d’eau chaude et laisser mijoter, jusqu’à ce que le dal nappe la cuillère.
        duree_min: 5
      - texte: Couper le feu, puis ajouter {garam-masala} et {coriandre}.
  - titre: Le tadka
    duree_min: 3
    etapes:
      - texte: Chauffer {ghee-tadka} dans la petite poêle, puis y jeter {cumin}, jusqu’à ce que les graines crépitent, en quelques secondes.
      - texte: Ajouter {ail-tadka} et {piments-seches}, jusqu’à ce que l’ail soit blond, pas brun.
        duree_min: 1
      - texte: Couper le feu, puis ajouter {asa-foetida}, {piment-cachemire} et {fenugrec}, jusqu’à ce que le ghee devienne rouge orangé.
      - texte: Verser aussitôt le tadka sur le dal, jusqu’à ce que ça grésille. Servir avec du riz ou des chapatis.

conservation:
  - 3 jours au réfrigérateur, dans une boîte fermée, une fois refroidi.
  - 3 mois au congélateur, sans le tadka.
  - Le dal épaissit en refroidissant. Pour le réchauffer, ajoutez un peu d’eau et remuez à feu doux. Un tadka frais, fait au dernier moment, lui rend tout son parfum.

si_ca_rate:
  - probleme: Les lentilles restent dures.
    solution: Elles sont sans doute vieilles. Prolongez la cuisson avec de l’eau chaude. La prochaine fois, faites-les tremper 30 min avant.
  - probleme: Le dal est trop épais.
    solution: Détendez-le avec de l’eau chaude, une cuillère à la fois.
  - probleme: L’ail du tadka a bruni.
    solution: Il sera amer. Recommencez le tadka, il ne prend que 2 min.

remplacer:
  - de: toor dal
    vers: lentilles corail
    ratio: "1:1"
    effet: Cuisson en 15 min, texture plus fondante. Plus facile à trouver en France.
  - de: ghee
    vers: huile neutre ou huile de coco
    ratio: "1:1"
    effet: Version végane, goût moins beurré.
  - de: asa-fœtida
    vers: 1 gousse d’ail en plus
    effet: Goût proche, moins soufré.
  - de: piment du Cachemire
    vers: paprika doux et une pointe de piment de Cayenne
    effet: Couleur et chaleur proches.

variantes:
  - nom: Dal tadka « dhaba »
    texte: Comme dans les restaurants de bord de route du Pendjab, le dal est fumé au charbon de bois juste avant de servir (technique du dhungar).
  - nom: Deux lentilles
    texte: Moitié toor dal, moitié lentilles corail (masoor dal). La cuisson est plus rapide.
  - nom: Dal fry
    texte: Le tadka est mélangé au dal au lieu d’être versé dessus.

conseils:
  - L’asa-fœtida du commerce est souvent coupée à la farine de blé. Pour un plat sans gluten, choisissez un hing certifié sans gluten.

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

Le dal est le plat de lentilles du quotidien dans le nord de l’Inde. Le « tadka » (appelé aussi chaunk ou vaghar selon les régions) est la technique qui le signe : on libère le parfum des épices dans une matière grasse brûlante, puis on verse le tout sur le plat, au dernier moment.

Les sources s’accordent sur la base : toor dal, curcuma, tadka au ghee avec cumin, ail et piment. Elles divergent sur l’oignon et la tomate, cuits avec les lentilles chez l’une, en masala séparé chez les autres. Cette fiche retient le masala séparé, plus savoureux.
