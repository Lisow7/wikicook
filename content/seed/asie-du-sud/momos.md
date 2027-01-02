---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: momos
langue: fr
titre: Momos au poulet
nom_origine:
  texte: मोमो
  transcription: momo
  langue: ne
region: asie-du-sud
origine: [Népal, Tibet]
type: plat
statut: brouillon
accroche: Des raviolis juteux cuits à la vapeur, avec une sauce tomate au sésame et au piment.
portions: 4
preparation_min: 70
cuisson_min: 25
niveau: moyen
prix: 1
materiel: [cuit-vapeur, rouleau à pâtisserie, mixeur, poêle]
mots_cles: [momo, momos, Népal, Tibet, raviolis, vapeur, poulet, achar]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 300, unite: g }
      - { id: eau, nom: eau, detail: tiède, quantite: 15, unite: cl }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
  - groupe: La farce
    liste:
      - { id: poulet, nom: haut de cuisse de poulet haché, quantite: 400, unite: g }
      - { id: chou-blanc, nom: chou blanc, detail: haché finement, quantite: 150, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché finement, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 20, unite: g }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 15, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: cumin, nom: cumin en poudre, quantite: 0.5, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.25, unite: c_cafe }
      - { id: sel-farce, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: beurre, nom: beurre, detail: fondu, quantite: 30, unite: g }
  - groupe: L’achar
    liste:
      - { id: tomate, nom: tomates mûres, quantite: 400, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: ail-achar, lexique: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: piment-rouge, nom: piment rouge frais, pluriel: piments rouges frais, quantite: 1, unite: piece, regle: a_gouter }
      - { id: sesame, nom: graines de sésame, detail: grillées, quantite: 2, unite: c_soupe }
      - { id: poivre-du-sichuan, nom: poivre du Sichuan moulu, quantite: 1, unite: pincee }
      - { id: sel-achar, lexique: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }

temps:
  - titre: La pâte et la farce
    duree_min: 50
    etapes:
      - texte: Mélanger {farine-de-ble}, {eau} et {sel}, puis pétrir, jusqu’à ce que la pâte soit lisse et ferme.
        duree_min: 10
      - texte: Laisser reposer sous un torchon humide.
        duree_min: 30
      - texte: Mélanger {poulet}, {chou-blanc}, {oignon}, {coriandre}, {gingembre}, {ail}, {cumin}, {curcuma}, {sel-farce} et {beurre}, jusqu’à ce que la farce colle.
        duree_min: 10
  - titre: L’achar
    duree_min: 15
    etapes:
      - texte: Cuire {tomate}, {ail-achar} et {piment-rouge} dans {huile-neutre}, jusqu’à ce que les tomates s’effondrent.
        duree_min: 10
      - texte: Mixer avec {sesame}, {poivre-du-sichuan} et {sel-achar}, jusqu’à ce que la sauce soit lisse.
        duree_min: 2
  - titre: Le pliage et la vapeur
    duree_min: 45
    etapes:
      - texte: Étaler des disques fins de 9 cm, garnir d’une cuillère à café bombée et plisser, jusqu’à ce que le sommet soit fermé.
        duree_min: 30
      - texte: Cuire à la vapeur dans un panier huilé, jusqu’à ce que la pâte soit brillante et la farce cuite à cœur.
        duree_min: 12
        note: "avec une sonde : 74 °C au centre"

conservation:
  - 2 jours au réfrigérateur, cuits.
  - 3 mois au congélateur, crus, congelés à plat ; 4 min de vapeur en plus.
  - Pour réchauffer, 5 min à la vapeur, bien chauds à cœur.

si_ca_rate:
  - probleme: Les momos collent au panier.
    solution: Huilez-le, ou posez-les sur des feuilles de chou.
  - probleme: La farce est sèche.
    solution: Prenez du haut de cuisse, plus gras, et n’oubliez pas le beurre.

remplacer:
  - de: poulet
    vers: porc ou bœuf haché
    ratio: "1:1"
    effet: Plus riche ; mêmes temps.
  - de: poulet
    vers: chou, champignons et tofu
    ratio: "1:1"
    effet: Version sans viande. Contient du soja.
  - de: pâte maison
    vers: feuilles de gyoza
    ratio: "300 g pour 40 feuilles"
    effet: Gain de 40 min. Contiennent du gluten.

variantes:
  - nom: Kothey
    texte: Dorez le fond à la poêle, puis ajoutez un peu d’eau et couvrez 8 min.
  - nom: Jhol momo
    texte: Servez-les dans l’achar allongé d’un bouillon chaud.

conseils:
  - "Étalez les bords plus fins que le centre : les plis seront moins épais."

sources:
  - titre: Nepali chicken dumplings (momo)
    auteur: Suraj Pradhan, SBS Food
    url: https://www.sbs.com.au/food/recipes/nepali-chicken-dumplings-momo
    niveau: B
    consulte_le: 2026-12-25
  - titre: A History of Momo, the Dumpling That Defines Nepali Cuisine
    auteur: Kunjal Bastola, Smithsonian Magazine
    url: https://www.smithsonianmag.com/travel/a-history-of-momo-the-dumpling-that-defines-nepali-cuisine-180988395/
    niveau: A
    consulte_le: 2026-12-25
---

L’origine du momo n’est écrite nulle part. On raconte que les marchands newars de Katmandou l’ont rapporté de Lhassa, ou que des Tibétains installés au Népal l’ont fait connaître.

Les sources s’accordent sur une farce grasse, l’oignon, le gingembre, la coriandre et une sauce tomate relevée. Le chef Suraj Pradhan prend des feuilles toutes prêtes ; cette fiche fait la pâte.
