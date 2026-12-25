---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tom-yam-kung
langue: fr
titre: Tom yam kung
nom_origine:
  texte: ต้มยำกุ้ง
  transcription: tom yam kung
  langue: th
region: asie-du-sud-est
origine: [Thaïlande]
type: entree
statut: brouillon
accroche: Une soupe de crevettes acide et pimentée, à la citronnelle, au galanga et au combava.
portions: 4
preparation_min: 20
cuisson_min: 20
niveau: facile
prix: 2
materiel: [casserole, passoire fine, pilon ou rouleau à pâtisserie]
mots_cles: [tom yam, soupe, crevettes, Thaïlande, citronnelle, piment, rapide]

ingredients:
  - groupe: Le bouillon
    liste:
      - { id: crevette, nom: grosse crevette crue entière, pluriel: grosses crevettes crues entières, quantite: 16, unite: piece }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 1.2, unite: l }
      - { id: citronnelle, nom: tige de citronnelle, pluriel: tiges de citronnelle, detail: "écrasées, en tronçons", quantite: 3, unite: piece }
      - { id: galanga, nom: galanga frais, detail: en tranches, quantite: 30, unite: g }
      - { id: echalote, nom: échalote, pluriel: échalotes, detail: en deux, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: combava, nom: feuille de combava, pluriel: feuilles de combava, detail: froissées, quantite: 6, unite: piece }
  - groupe: La soupe
    liste:
      - { id: champignon-de-paris, nom: pleurotes ou champignons de Paris, detail: en morceaux, quantite: 200, unite: g }
      - { id: pate-de-piment-grille, nom: pâte de piment grillé (nam prik pao), quantite: 2, unite: c_soupe }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 4, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: piment-rouge, nom: petit piment oiseau, pluriel: petits piments oiseaux, detail: écrasés, quantite: 3, unite: piece, regle: a_gouter }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: en feuilles, quantite: 10, unite: g }

temps:
  - titre: Le bouillon
    duree_min: 20
    etapes:
      - texte: Décortiquer {crevette}, garder les têtes et les carapaces, et retirer le boyau noir.
        duree_min: 5
      - texte: Faire revenir têtes et carapaces dans {huile-neutre}, jusqu’à ce qu’elles soient rouge orangé.
        duree_min: 3
      - texte: Verser {eau} et mijoter, jusqu’à ce que le bouillon soit parfumé et orange.
        duree_min: 10
        note: puis filtrer
  - titre: La soupe
    duree_min: 15
    etapes:
      - texte: Infuser {citronnelle}, {galanga}, {echalote} et {combava} dans le bouillon frémissant, jusqu’à ce que l’odeur soit citronnée.
        duree_min: 5
      - texte: Ajouter {champignon-de-paris}, {pate-de-piment-grille}, {sauce-poisson} et {sucre}, jusqu’à ce que les champignons soient tendres.
        duree_min: 4
      - texte: Pocher les crevettes, jusqu’à ce qu’elles soient roses et fermes.
        duree_min: 2
      - texte: Ajouter hors du feu {piment-rouge}, le jus de {citron-vert} et {coriandre}.
        duree_min: 1

conservation:
  - 1 jour au réfrigérateur, sans les crevettes.
  - 2 mois au congélateur pour le bouillon seul.
  - Pour réchauffer, 5 min à feu doux, puis pocher des crevettes fraîches.

si_ca_rate:
  - probleme: La soupe est amère.
    solution: "Le citron vert a bouilli : ajoutez-le toujours hors du feu."
  - probleme: Elle manque de relief.
    solution: "Goûtez dans l’ordre : sel (sauce poisson), acide (citron vert), puis piquant."

remplacer:
  - de: galanga
    vers: gingembre
    ratio: "30 g pour 15 g"
    effet: Plus piquant, moins camphré.
  - de: combava
    vers: zeste de citron vert
    ratio: "6 feuilles pour 1 zeste"
    effet: Moins floral, à ajouter à la fin.
  - de: crevettes
    vers: champignons, le double, et tofu
    effet: "Version sans crevettes : prenez aussi une pâte de piment sans crevettes et de la sauce soja. Contient du soja."

variantes:
  - nom: Crémeuse (nam khon)
    texte: Ajoutez 15 cl de lait ou de lait de coco avant les crevettes.
  - nom: Au poulet
    texte: "Le tom yam kai : 400 g de poulet en lamelles, 8 min de cuisson."

conseils:
  - "On ne mange ni la citronnelle, ni le galanga, ni les feuilles : laissez-les au bord du bol."
  - "Avec 3 petits piments, la soupe est déjà très forte : commencez par un seul."

sources:
  - titre: Tomyum Kung
    auteur: Unesco
    url: https://ich.unesco.org/en/RL/01879
    niveau: A
    consulte_le: 2026-12-25
  - titre: How to make tom yam kung
    auteur: Michelin Guide Thailand
    url: https://guide.michelin.com/th/en/article/dining-in/how-to-make-tom-yam-kung-the-epitome-of-delicious-and-nutritious-thai-cuisine
    niveau: A
    consulte_le: 2026-12-25
---

La soupe vient des villages au bord des rivières de la plaine centrale, riches en grosses crevettes d’eau douce. L’Unesco l’a inscrite au patrimoine immatériel en 2024.

La version claire est la plus ancienne : le gras des crevettes de rivière suffisait à lui donner du corps. Avec des crevettes de mer, beaucoup ajoutent du lait. Cette fiche reste claire, avec un peu de pâte de piment.
