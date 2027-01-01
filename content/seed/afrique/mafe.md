---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: mafe
langue: fr
titre: Mafé au poulet
region: afrique
origine: [Mali, Sénégal, Afrique de l’Ouest]
type: plat
statut: brouillon
accroche: Un ragoût de poulet et de légumes dans une sauce épaisse à la pâte d’arachide et à la tomate, servi sur du riz blanc.
portions: 4
preparation_min: 20
cuisson_min: 60
niveau: facile
prix: 2
materiel: [grande cocotte ou faitout, cuillère en bois]
mots_cles: [mafé, maafe, arachide, cacahuète, poulet, Sénégal, Mali]

ingredients:
  - groupe: Le ragoût
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: arachide de préférence, quantite: 3, unite: c_soupe }
      - { id: poulet, nom: morceaux de poulet, detail: "cuisses et hauts de cuisse", quantite: 1.2, unite: kg }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: piment-antillais, nom: piment antillais ou petit piment rouge, pluriel: piments antillais ou petits piments rouges, quantite: 1, unite: piece, regle: a_gouter }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 70, unite: g }
      - { id: pate-d-arachide, nom: pâte d’arachide, detail: "beurre de cacahuète nature, sans sucre", quantite: 200, unite: g }
      - { id: eau, nom: eau, elision: true, quantite: 1, unite: l }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Les légumes
    liste:
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en tronçons, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: patate-douce, nom: patate douce, pluriel: patates douces, detail: en gros cubes, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: pomme-de-terre, nom: pomme de terre, pluriel: pommes de terre, detail: en gros cubes, quantite: 2, unite: piece, regle: entier_ou_moitie }
  - groupe: Pour servir
    liste:
      - { id: riz, nom: riz blanc, detail: cuit à part, quantite: 300, unite: g }

temps:
  - titre: La sauce
    duree_min: 20
    etapes:
      - texte: Dorer {poulet} de tous côtés dans la cocotte avec {huile-neutre}, jusqu’à ce que la peau soit bien colorée.
        duree_min: 8
      - texte: Ajouter {oignon} et {piment-antillais}, jusqu’à ce que l’oignon soit doré.
        duree_min: 5
        note: sans couper le piment
      - texte: Ajouter {ail} et {concentre-de-tomate} en remuant, jusqu’à ce que le concentré fonce un peu.
        duree_min: 3
      - texte: Délayer {pate-d-arachide} avec {eau}, puis verser dans la cocotte avec {laurier}, {sel} et {poivre-noir}, jusqu’à ce que la sauce frémisse.
        duree_min: 4
        note: délayer d’abord dans un peu d’eau chaude
  - titre: Le mijotage
    duree_min: 45
    etapes:
      - texte: Laisser mijoter à feu doux en remuant souvent, jusqu’à ce que la sauce commence à épaissir.
        duree_min: 15
        note: la pâte d’arachide attache vite au fond
      - texte: Ajouter {carotte}, puis 10 min plus tard {patate-douce} et {pomme-de-terre}, jusqu’à ce que les légumes soient tendres sous le couteau.
        duree_min: 30
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Retirer le piment et le laurier, goûter, puis servir sur {riz}.
        note: la sauce nappe la cuillère, un peu d’huile rouge perle en surface

conservation:
  - 3 jours au réfrigérateur, souvent meilleur réchauffé.
  - "Le riz cuit à part : 1 jour, refroidi vite."
  - 3 mois au congélateur, sans les pommes de terre, qui deviennent granuleuses.
  - "Pour réchauffer, ajoutez un peu d’eau : la sauce épaissit en refroidissant."

si_ca_rate:
  - probleme: La sauce a attaché au fond.
    solution: Ne grattez pas. Transvasez le dessus dans une autre casserole, puis continuez à feu plus doux en remuant.
  - probleme: La sauce est trop épaisse.
    solution: Ajoutez de l’eau chaude, un peu à la fois.
  - probleme: Le plat est trop piquant.
    solution: Servez avec plus de riz, ou ajoutez de la pâte d’arachide. La prochaine fois, retirez le piment plus tôt.

remplacer:
  - de: poulet
    vers: bœuf en morceaux
    ratio: "1:1"
    effet: Version classique au Sénégal, avec 1 h de mijotage en plus avant les légumes.
  - de: poulet
    vers: pois chiches cuits et patate douce en plus
    effet: Version végane, 30 min de mijotage suffisent.

variantes:
  - nom: Au nététou
    texte: Des graines de néré fermentées, pilées avec l’oignon et l’ail, comme souvent au Sénégal et au Mali. Goût plus profond.
  - nom: Autres légumes
    texte: Chou, navet, aubergine ou potiron selon la saison.

conseils:
  - L’arachide est un allergène majeur, qui peut provoquer des réactions graves. Prévenez vos invités.
  - Un piment antillais entier parfume sans trop piquer. S’il éclate, le plat devient très fort.

sources:
  - titre: Recette du mafé
    auteur: Au Sénégal
    url: https://www.au-senegal.com/le-mafe,3446
    niveau: B
    consulte_le: 2026-12-17
  - titre: Poulet mafé (à la sauce d’arachide)
    auteur: Amina Savoura, Afrik.com
    url: https://www.afrik.com/poulet-mafe-a-la-sauce-darachide
    niveau: B
    consulte_le: 2026-12-17
---

Originaire du Mali, associé aux peuples mandingue et bambara, le mafé est devenu un plat du quotidien dans toute l’Afrique de l’Ouest, au Sénégal en particulier.

Les sources s’accordent sur la base : viande dorée, concentré de tomate, pâte d’arachide, piment, légumes et riz blanc. Elles divergent sur la viande ; cette fiche retient le poulet, plus rapide que le bœuf.
