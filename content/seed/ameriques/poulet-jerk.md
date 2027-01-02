---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: poulet-jerk
langue: fr
titre: Poulet jerk
nom_origine:
  texte: Jerk chicken
  langue: en
region: ameriques
origine: [Jamaïque]
type: plat
statut: brouillon
accroche: Du poulet mariné au piment de la Jamaïque, au thym et au piment antillais, grillé et presque noir.
portions: 4
preparation_min: 20
cuisson_min: 50
niveau: facile
prix: 1
materiel: [mixeur, grand saladier, plaque et grille de four, gants]
mots_cles: [jerk, poulet jerk, Jamaïque, barbecue, grillade, piment, Caraïbes, four]

ingredients:
  - groupe: Le poulet
    liste:
      - { id: poulet, nom: cuisses et pilons de poulet, quantite: 1.4, unite: kg }
  - groupe: La marinade
    liste:
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: piment-antillais, nom: piment antillais, pluriel: piments antillais, detail: sans les graines, quantite: 2, unite: piece, regle: a_gouter }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, quantite: 20, unite: g }
      - { id: thym, nom: thym séché, quantite: 1, unite: c_soupe }
      - { id: piment-de-la-jamaique, nom: piment de la Jamaïque moulu, quantite: 1.5, unite: c_soupe }
      - { id: cannelle, nom: cannelle en poudre, quantite: 0.5, unite: c_cafe }
      - { id: muscade, nom: noix de muscade râpée, quantite: 1, unite: pincee }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: cassonade, nom: sucre brun, quantite: 2, unite: c_soupe }
      - { id: sauce-soja, nom: sauce soja, quantite: 3, unite: c_soupe }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }

temps:
  - titre: La marinade
    duree_min: 730
    etapes:
      - texte: Mixer {ciboule}, {piment-antillais}, {ail}, {gingembre}, {thym}, {piment-de-la-jamaique}, {cannelle}, {muscade}, {poivre-noir}, {cassonade}, {sauce-soja}, le jus de {citron-vert}, {huile-neutre} et {sel}, jusqu’à ce que la pâte soit lisse.
        duree_min: 5
      - texte: Entailler {poulet} et frotter partout avec la marinade, gants aux mains.
        duree_min: 5
      - texte: Laisser mariner au réfrigérateur toute la nuit, deux jours au plus.
        duree_min: 720
  - titre: La cuisson
    duree_min: 55
    etapes:
      - texte: Cuire sur la grille du four à 210 °C, jusqu’à ce que le jus soit clair près de l’os.
        duree_min: 45
        note: "badigeonner une fois de marinade, à mi-cuisson · avec une sonde : 74 °C au plus épais"
      - texte: Finir sous le gril, jusqu’à ce que la peau noircisse par endroits.
        duree_min: 4
      - texte: Laisser reposer avant de servir.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur.
  - 3 mois au congélateur, cru dans sa marinade.
  - Pour réchauffer, 15 min au four à 180 °C, couvert, bien chaud à cœur.

si_ca_rate:
  - probleme: Le poulet brûle avant d’être cuit.
    solution: "Le sucre va vite : baissez à 180 °C et couvrez, puis finissez au gril."
  - probleme: C’est trop fort.
    solution: Un seul piment, sans graines ni membranes, garde le parfum.

remplacer:
  - de: piment antillais
    vers: habanero
    ratio: "1:1"
    effet: Même famille, même force.
  - de: piment antillais
    vers: piment rouge doux et un peu de Cayenne
    ratio: "1:1"
    effet: Bien plus doux.
  - de: sauce soja
    vers: sel et 1 c. à soupe de mélasse
    ratio: "3 c. à soupe pour 2 c. à café"
    effet: Sans soja, plus proche du jerk ancien.
  - de: poulet
    vers: porc, ou courge et patates douces
    ratio: "1:1"
    effet: "Légumes : 30 min de marinade, 35 min de four."

variantes:
  - nom: Au barbecue
    texte: Braises d’un seul côté, poulet de l’autre, couvercle fermé, 1 h, avec du bois fumé si possible.

conseils:
  - "Le piment antillais brûle la peau : mettez des gants et ne touchez pas vos yeux."
  - "Ne servez pas la marinade crue : faites-la bouillir 5 min pour en faire une sauce."

sources:
  - titre: A Brief History of Jamaican Jerk
    auteur: Vaughn Stafford Gray, Smithsonian Magazine
    url: https://www.smithsonianmag.com/arts-culture/brief-history-jamaican-jerk-180976597/
    niveau: A
    consulte_le: 2026-12-25
  - titre: Best Jamaican Jerk Chicken
    auteur: Michelle et Suzanne Rousseau, Saveur
    url: https://www.saveur.com/best-jamaican-jerk-chicken-recipe
    niveau: A
    consulte_le: 2026-12-25
---

Le jerk vient des Marrons, des esclaves en fuite dans les montagnes, qui l’ont appris auprès des Taïnos. Ils cuisaient le sanglier dans une fosse couverte, pour que la fumée ne les trahisse pas.

Les sources s’accordent sur le piment de la Jamaïque, le piment antillais, la ciboule et le thym, et sur une nuit de marinade au moins. L’une ajoute du café et du rhum ; cette fiche s’en passe.
