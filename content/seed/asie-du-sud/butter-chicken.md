---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: butter-chicken
langue: fr
titre: Butter chicken
nom_origine:
  texte: मुर्ग़ मक्खनी
  transcription: murgh makhani
  langue: hi
region: asie-du-sud
origine: [Inde, Delhi]
type: plat
statut: brouillon
accroche: Du poulet mariné au yaourt et grillé, dans une sauce tomate douce au beurre et aux épices.
portions: 4
preparation_min: 30
cuisson_min: 45
niveau: moyen
prix: 2
materiel: [saladier, plaque de four, sauteuse, mixeur]
mots_cles: [butter chicken, poulet au beurre, curry, Inde, poulet]

ingredients:
  - groupe: La marinade
    liste:
      - { id: poulet, nom: hauts de cuisse de poulet désossés, detail: en gros morceaux, quantite: 700, unite: g }
      - { id: yaourt, nom: yaourt nature entier, quantite: 150, unite: g }
      - { id: citron, nom: jus de citron, quantite: 1, unite: c_soupe }
      - { id: ail-marinade, lexique: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre-marinade, lexique: gingembre, nom: gingembre frais, detail: râpé, quantite: 10, unite: g }
      - { id: piment-du-cachemire, nom: piment du Cachemire en poudre, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce
    liste:
      - { id: beurre, nom: beurre, quantite: 60, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: haché, quantite: 10, unite: g }
      - { id: garam-masala, nom: garam masala, quantite: 2, unite: c_cafe }
      - { id: tomate, nom: coulis de tomate (passata), quantite: 500, unite: g }
      - { id: noix-de-cajou, nom: noix de cajou nature, quantite: 50, unite: g }
      - { id: eau, nom: eau, quantite: 15, unite: cl }
      - { id: creme, nom: crème liquide entière, quantite: 10, unite: cl }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: fenugrec, nom: feuilles de fenugrec séchées (kasuri methi), quantite: 1, unite: c_cafe, facultatif: true }

temps:
  - titre: Le poulet
    duree_min: 260
    etapes:
      - texte: Mélanger {yaourt}, {citron}, {ail-marinade}, {gingembre-marinade}, {piment-du-cachemire}, {curcuma} et {sel}, puis enrober {poulet}.
        duree_min: 5
      - texte: Couvrir et laisser mariner au réfrigérateur.
        duree_min: 240
        note: ou une nuit
      - texte: Étaler le poulet sur la plaque et griller en haut du four à 240 °C, jusqu’à ce que les bords noircissent un peu.
        duree_min: 15
  - titre: La sauce
    duree_min: 35
    etapes:
      - texte: Faire revenir {oignon} avec la moitié de {beurre}, jusqu’à ce que l’oignon soit doré.
        duree_min: 8
      - texte: Ajouter {ail}, {gingembre} et {garam-masala} en remuant, jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Ajouter {tomate}, {noix-de-cajou} et {eau}, puis mijoter, jusqu’à ce que les noix de cajou soient tendres.
        duree_min: 12
      - texte: Mixer la sauce hors du feu, jusqu’à ce que la sauce soit très lisse.
        duree_min: 2
        note: "attention à la vapeur : ne remplissez pas le mixeur"
      - texte: Ajouter le poulet et son jus, puis mijoter à feu doux, jusqu’à ce que la chair soit blanche à cœur.
        duree_min: 10
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Ajouter {creme}, {sucre}, {fenugrec} et le reste du beurre, jusqu’à ce que la sauce brille.
        duree_min: 2

conservation:
  - 3 jours au réfrigérateur.
  - 3 mois au congélateur.

si_ca_rate:
  - probleme: La sauce est acide.
    solution: Ajoutez une cuillère de crème et une pincée de sucre.
  - probleme: Le poulet est sec.
    solution: Prenez des hauts de cuisse, pas du blanc, et ne prolongez pas le mijotage.

remplacer:
  - de: noix de cajou
    vers: rien, et 5 cl de crème en plus
    effet: Sans fruits à coque dans la sauce, un peu moins épaisse.
  - de: poulet
    vers: paneer ou tofu ferme
    ratio: "700 g pour 400 g"
    effet: Version végétarienne. Marinez 30 min et ne faites que dorer. Contient du lait ou du soja.
  - de: beurre et crème
    vers: huile neutre et lait de coco
    ratio: "1:1"
    effet: Sans crème ni beurre ; le yaourt de la marinade contient toujours du lait.

variantes:
  - nom: Au barbecue
    texte: "Grillez le poulet en brochettes : c’est ce qui se rapproche le plus du tandoor."

conseils:
  - Les noix de cajou sont un allergène majeur, invisible dans la sauce mixée. Prévenez vos invités.
  - À servir avec du riz basmati ou des naans.

sources:
  - titre: Butter Chicken Recipe
    auteur: Swasthi Shreekanth, Swasthi’s Recipes
    url: https://www.indianhealthyrecipes.com/butter-chicken/
    niveau: B
    consulte_le: 2026-12-25
  - titre: What is butter chicken and where is it from ?
    auteur: Mallika Basu, National Geographic
    url: https://nationalgeographic.com/travel/article/what-is-butter-chicken
    niveau: A
    consulte_le: 2026-12-25
---

L’histoire commence au restaurant Moti Mahal, à Peshawar puis à Delhi après 1947 : on y réutilisait le poulet tandoori dans une sauce à la tomate. Deux familles s’en disputent l’invention, jusque devant la justice indienne en 2024.

Cette fiche reprend les étapes d’une recette familiale indienne, avec marinade au yaourt, sauce mixée aux noix de cajou, beurre et fenugrec. Le four très chaud remplace le tandoor.
