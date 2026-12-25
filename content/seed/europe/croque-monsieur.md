---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: croque-monsieur
langue: fr
titre: Croque-monsieur
region: europe
origine: [France, Paris]
type: plat
statut: brouillon
accroche: Pain de mie, jambon et gruyère, sous une béchamel gratinée au four.
portions: 4
preparation_min: 15
cuisson_min: 20
niveau: facile
prix: 1
materiel: [petite casserole, fouet, plaque de four, papier cuisson]
mots_cles: [croque-monsieur, croque, sandwich, jambon, fromage, rapide]

ingredients:
  - groupe: La béchamel
    liste:
      - { id: beurre, nom: beurre, quantite: 30, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 30, unite: g }
      - { id: lait, nom: lait entier, quantite: 35, unite: cl }
      - { id: muscade, nom: noix de muscade râpée, quantite: 1, unite: pincee }
      - { id: sel, nom: sel, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Les croques
    liste:
      - { id: pain-de-mie, nom: tranche de pain de mie, pluriel: tranches de pain de mie, quantite: 8, unite: piece }
      - { id: moutarde, nom: moutarde de Dijon, quantite: 1, unite: c_soupe }
      - { id: jambon-blanc, nom: tranche de jambon blanc, pluriel: tranches de jambon blanc, quantite: 4, unite: piece }
      - { id: gruyere, nom: gruyère râpé, quantite: 200, unite: g }

temps:
  - titre: La béchamel
    duree_min: 10
    etapes:
      - texte: Faire fondre {beurre}, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange mousse, sans colorer.
        duree_min: 2
      - texte: Verser {lait} peu à peu en fouettant, puis cuire, jusqu’à ce que la sauce nappe bien la cuillère.
        duree_min: 6
      - texte: Assaisonner avec {muscade} et {sel}.
        duree_min: 1
  - titre: Le montage et la cuisson
    duree_min: 20
    etapes:
      - texte: Étaler {moutarde} et un peu de béchamel sur la moitié de {pain-de-mie}.
        duree_min: 5
      - texte: Répartir {jambon-blanc} et la moitié de {gruyere}, puis refermer avec les autres tranches.
        duree_min: 3
      - texte: Napper du reste de béchamel et du reste de fromage, sur la plaque.
        duree_min: 2
      - texte: Cuire au four à 220 °C, jusqu’à ce que le dessus soit bien doré et bouillonne.
        duree_min: 10

conservation:
  - 2 jours au réfrigérateur, bien emballés.
  - Pour réchauffer, 10 min au four à 180 °C. Au micro-ondes, le pain ramollit.

si_ca_rate:
  - probleme: Le pain est mou.
    solution: Grillez d’abord les tranches 3 min, et gardez une béchamel assez épaisse.
  - probleme: Le dessus brûle avant que le cœur soit chaud.
    solution: Baissez à 190 °C et descendez la plaque d’un cran.

remplacer:
  - de: jambon blanc
    vers: champignons poêlés
    ratio: "1 tranche pour 60 g"
    effet: Version sans viande.
  - de: gruyère
    vers: comté, emmental ou cheddar
    ratio: "1:1"
    effet: Le comté est plus fruité, l’emmental plus doux.

variantes:
  - nom: Croque-madame
    texte: Posez un œuf au plat sur chaque croque au moment de servir.
  - nom: À la poêle, sans béchamel
    texte: Beurrez l’extérieur du pain et faites dorer 4 min par face.

conseils:
  - Servez avec une salade verte à la moutarde.

sources:
  - titre: "Le croque-monsieur : son histoire et nos meilleures adresses"
    auteur: Mathilde Bourge, Gault & Millau
    url: https://fr.gaultmillau.com/fr/news/le-croque-monsieur-son-histoire-et-nos-meilleures-adresses
    niveau: A
    consulte_le: 2026-12-25
  - titre: Guillaume Brahimi’s croque monsieur
    auteur: Guillaume Brahimi, SBS Food
    url: https://www.sbs.com.au/food/recipes/guillaume-croque-monsieur
    niveau: B
    consulte_le: 2026-12-25
  - titre: Croque-monsieur à la béchamel
    auteur: Chloé Martin, Demotivateur Food
    url: https://www.demotivateur.fr/food/recette/croque-monsieur-a-la-bechamel-691
    niveau: B
    consulte_le: 2026-12-25
---

Il apparaît sur les cartes des cafés parisiens vers 1910, et Marcel Proust le cite dès 1919. Une anecdote l’attribue à un patron de café à court de baguette, mais rien ne le prouve.

La béchamel divise : certaines recettes s’en passent, d’autres en font tout le moelleux. Cette fiche en met, avec un four très chaud, et donne la version à la poêle dans les variantes.
