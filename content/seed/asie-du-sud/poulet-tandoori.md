---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: poulet-tandoori
langue: fr
titre: Poulet tandoori
nom_origine:
  texte: तंदूरी चिकन
  transcription: tandūrī cikan
  langue: hi
region: asie-du-sud
origine: [Inde, Pendjab, Pakistan]
type: plat
statut: brouillon
accroche: Du poulet mariné au yaourt et aux épices, rouge et un peu brûlé au bord, cuit au four très chaud.
portions: 4
preparation_min: 20
cuisson_min: 35
niveau: facile
prix: 2
materiel: [grand saladier, plaque et grille de four, pinceau]
mots_cles: [tandoori, poulet, Inde, yaourt, four, grillade]

ingredients:
  - groupe: Le poulet
    liste:
      - { id: poulet, nom: cuisses et pilons de poulet, detail: sans la peau, quantite: 1.2, unite: kg }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
  - groupe: La marinade
    liste:
      - { id: yaourt, nom: yaourt grec, quantite: 150, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 20, unite: g }
      - { id: piment-du-cachemire, nom: piment du Cachemire en poudre, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: garam-masala, nom: garam masala, quantite: 1.5, unite: c_cafe }
      - { id: cumin, nom: cumin en poudre, quantite: 1, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 1, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.25, unite: c_cafe }
      - { id: fenugrec, nom: feuilles de fenugrec séchées, quantite: 1, unite: c_cafe }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
  - groupe: La cuisson
    liste:
      - { id: beurre, nom: beurre, detail: fondu, quantite: 30, unite: g }

temps:
  - titre: La marinade
    duree_min: 380
    etapes:
      - texte: Entailler profondément {poulet}, trois fois par morceau.
        duree_min: 5
      - texte: Frotter la viande avec le jus de {citron} et {sel}.
        duree_min: 10
      - texte: Mélanger {yaourt}, {ail}, {gingembre}, {piment-du-cachemire}, {garam-masala}, {cumin}, {coriandre-en-poudre}, {curcuma}, {fenugrec} et {huile-neutre}, puis enrober le poulet.
        duree_min: 5
      - texte: Laisser mariner au réfrigérateur, une nuit si possible.
        duree_min: 360
  - titre: La cuisson
    duree_min: 40
    etapes:
      - texte: Cuire sur la grille du four à 230 °C, la plaque en dessous, jusqu’à ce que la marinade sèche.
        duree_min: 15
      - texte: Retourner et badigeonner avec {beurre}, jusqu’à ce que le jus soit clair près de l’os.
        duree_min: 15
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Finir sous le gril, jusqu’à ce que les bords noircissent par endroits.
        duree_min: 4
      - texte: Laisser reposer avant de servir.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur.
  - 2 mois au congélateur, cuit.
  - Pour réchauffer, 10 min au four à 180 °C, couvert, bien chaud à cœur.

si_ca_rate:
  - probleme: Le poulet bout au lieu de griller.
    solution: Sortez-le de la marinade sans l’essorer, espacez les morceaux et servez-vous de la grille, pas du plat.
  - probleme: La couleur est pâle.
    solution: Celle des restaurants vient souvent d’un colorant. Le piment du Cachemire suffit, sans plus.

remplacer:
  - de: yaourt
    vers: yaourt de soja nature et 1 c. à soupe de citron
    ratio: "1:1"
    effet: "Moins de lait : remplacez aussi le beurre par de l’huile. Contient du soja."
  - de: piment du Cachemire
    vers: paprika doux et une pincée de Cayenne
    ratio: "1:1"
    effet: Même couleur, plus doux.
  - de: poulet
    vers: paneer ou chou-fleur
    ratio: "1:1"
    effet: "Version sans viande : 20 min au four. Le paneer contient du lait."

variantes:
  - nom: Tikka
    texte: "Du haut de cuisse en gros dés sur des brochettes : 15 min à 230 °C."

conseils:
  - Servez avec des oignons crus au citron et du naan.
  - Le reste va dans un poulet au beurre.

sources:
  - titre: Tandoori Chicken Recipe
    auteur: Swasthi Shreekanth, Swasthi’s Recipes
    url: https://www.indianhealthyrecipes.com/tandoori-chicken-recipe/
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Tandoori chicken : inventor’s grandson shares first-ever recipe"
    auteur: Iona Stanley, Gulf News
    url: https://gulfnews.com/going-out/restaurants/tandoori-chicken-inventors-grandson-shares-first-ever-recipe-1.1026244
    niveau: B
    consulte_le: 2026-12-25
---

Le tandoor est un four d’argile en forme de jarre, chauffé au charbon. On attribue la recette à Kundan Lal Gujral, du restaurant Moti Mahal, il y a environ un siècle.

Les sources s’accordent sur les entailles, le citron salé d’abord, puis six heures de yaourt épicé au moins. La maison Moti Mahal refuse les colorants et garde secrète la liste de ses seize épices.
