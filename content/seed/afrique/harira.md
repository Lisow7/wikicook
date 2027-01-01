---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: harira
langue: fr
titre: Harira
nom_origine:
  texte: حريرة
  transcription: ḥarīra
  langue: ar
region: afrique
origine: [Maroc]
type: plat
statut: brouillon
accroche: Une soupe épaisse à la tomate, aux lentilles et aux pois chiches, parfumée au gingembre et à la coriandre.
portions: 6
preparation_min: 30
cuisson_min: 95
niveau: facile
prix: 1
materiel: [grande marmite, râpe, fouet, bol]
mots_cles: [harira, soupe, Maroc, ramadan, lentilles, pois chiches, hiver]

ingredients:
  - groupe: La soupe
    liste:
      - { id: agneau, nom: épaule d’agneau, detail: en petits dés, quantite: 250, unite: g }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 3, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: râpé, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: celeri-branche, nom: branche de céleri, pluriel: branches de céleri, detail: hachée finement, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre et persil, detail: ciselés, quantite: 30, unite: g }
      - { id: gingembre, nom: gingembre moulu, quantite: 2, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: cannelle, nom: cannelle en poudre, quantite: 0.5, unite: c_cafe }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: tomate, nom: tomates mûres ou concassées en boîte, quantite: 1, unite: kg }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 3, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 2, unite: l }
      - { id: lentilles-brunes, nom: lentilles brunes ou vertes, quantite: 100, unite: g }
      - { id: pois-chiche, nom: pois chiches cuits, quantite: 240, unite: g }
      - { id: riz, nom: riz blanc, quantite: 40, unite: g }
  - groupe: La liaison
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 60, unite: g }
      - { id: eau-liaison, lexique: eau, nom: eau, quantite: 25, unite: cl }
  - groupe: Le service
    liste:
      - { id: citron, nom: citron, pluriel: citrons, detail: en quartiers, quantite: 1, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La soupe
    duree_min: 80
    etapes:
      - texte: Faire revenir {agneau} et {oignon} dans {huile-d-olive}, jusqu’à ce que la viande soit dorée.
        duree_min: 8
      - texte: Ajouter {celeri-branche}, {gingembre}, {curcuma}, {cannelle}, {poivre-noir} et {sel}, jusqu’à ce que les épices embaument.
        duree_min: 2
      - texte: Verser {tomate}, {concentre-de-tomate}, {eau} et {lentilles-brunes}, puis mijoter à couvert, jusqu’à ce que la viande et les lentilles soient tendres.
        duree_min: 45
      - texte: Ajouter {pois-chiche} et {riz}, jusqu’à ce que le riz soit cuit.
        duree_min: 18
  - titre: L’épaississement
    duree_min: 15
    etapes:
      - texte: Fouetter {farine-de-ble} et {eau-liaison} dans un bol, jusqu’à ce qu’il n’y ait plus de grumeaux.
        duree_min: 3
      - texte: Verser en filet dans la soupe en remuant sans arrêt, jusqu’à ce qu’elle soit veloutée.
        duree_min: 8
        note: arrêter à la texture voulue
      - texte: Ajouter {coriandre} et servir avec {citron}.
        duree_min: 2

conservation:
  - "1 jour au réfrigérateur, à cause du riz : elle épaissit, rallongez-la d’un peu d’eau."
  - 3 mois au congélateur, avant d’ajouter le riz et la farine.
  - Pour réchauffer, 10 min à feu doux en remuant souvent.

si_ca_rate:
  - probleme: La soupe a des grumeaux.
    solution: "La farine a été versée trop vite : donnez un coup de mixeur dans la partie liquide."
  - probleme: Elle accroche au fond.
    solution: "Les lentilles tombent : baissez le feu et remuez toutes les 5 min après la liaison."

remplacer:
  - de: agneau
    vers: bœuf ou poulet
    ratio: "1:1"
    effet: Aussi courant au Maroc.
  - de: agneau
    vers: rien, avec 100 g de lentilles de plus
    effet: Version sans viande, très répandue.
  - de: farine
    vers: fécule de maïs
    ratio: "60 g pour 40 g"
    effet: Plus lisse, moins opaque.

variantes:
  - nom: Aux vermicelles
    texte: Remplacez le riz par 40 g de vermicelles de blé, cuits 5 min à la fin.

conseils:
  - Servez avec des dattes, des œufs durs et du pain.

sources:
  - titre: "Harira Recipe : Moroccan Tomato Soup with Chickpeas and Lentils"
    auteur: Christine Benlafquih, Taste of Maroc
    url: https://tasteofmaroc.com/?p=207
    niveau: B
    consulte_le: 2026-12-25
  - titre: Harira
    auteur: Suzy Karadsheh, The Mediterranean Dish
    url: https://www.themediterraneandish.com/harira-recipe/
    niveau: B
    consulte_le: 2026-12-25
---

La harira ouvre le repas du soir pendant le ramadan au Maroc, souvent avec des dattes. Son nom est rapproché du mot arabe pour « soie », à cause de sa texture.

Les sources s’accordent sur la tomate, les lentilles, les pois chiches et les herbes. L’une contient de la viande et se lie à la farine délayée, la « tedouira » ; l’autre est végétale et compte sur les lentilles corail. Cette fiche suit la première.
