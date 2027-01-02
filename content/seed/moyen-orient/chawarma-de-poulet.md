---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: chawarma-de-poulet
langue: fr
titre: Chawarma de poulet
nom_origine:
  texte: شاورما دجاج
  transcription: shāwarma dajāj
  langue: ar
region: moyen-orient
origine: [Liban, Syrie]
type: plat
statut: brouillon
accroche: Du poulet mariné aux épices, grillé à la poêle, roulé dans un pain avec une sauce à l’ail.
portions: 4
preparation_min: 25
cuisson_min: 20
niveau: facile
prix: 2
materiel: [saladier, poêle en fonte ou à fond épais, planche]
mots_cles: [chawarma, shawarma, poulet, Liban, street food, sandwich]

ingredients:
  - groupe: Le poulet mariné
    liste:
      - { id: poulet, nom: hauts de cuisse de poulet, detail: sans peau ni os, quantite: 800, unite: g }
      - { id: yaourt-marinade, lexique: yaourt, nom: yaourt nature, quantite: 3, unite: c_soupe }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 3, unite: c_soupe }
      - { id: cumin, nom: cumin en poudre, quantite: 2, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 2, unite: c_cafe }
      - { id: paprika, nom: paprika fumé, quantite: 2, unite: c_cafe }
      - { id: cardamome-moulue, lexique: cardamome, nom: cardamome moulue, quantite: 1, unite: c_cafe }
      - { id: cannelle, nom: cannelle en poudre, quantite: 0.5, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce à l’ail
    liste:
      - { id: yaourt, nom: yaourt grec, quantite: 150, unite: g }
      - { id: ail-sauce, lexique: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tahini, nom: tahini, quantite: 1, unite: c_soupe }
  - groupe: Le montage
    liste:
      - { id: pain, nom: pain libanais ou pita, pluriel: pains libanais ou pitas, quantite: 4, unite: piece }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en tranches, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: cornichon, nom: cornichon, pluriel: cornichons, detail: en lamelles, quantite: 8, unite: piece }
      - { id: laitue, nom: feuille de laitue, pluriel: feuilles de laitue, quantite: 8, unite: piece }

temps:
  - titre: La marinade
    duree_min: 130
    etapes:
      - texte: Mélanger {yaourt-marinade}, le jus de {citron}, {ail}, {huile-d-olive}, {cumin}, {coriandre-en-poudre}, {paprika}, {cardamome-moulue}, {cannelle} et {sel}.
        duree_min: 10
      - texte: Enrober {poulet} et laisser mariner au réfrigérateur, 2 h au moins.
        duree_min: 120
        note: une nuit, c’est encore mieux
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Saisir le poulet dans la poêle très chaude, jusqu’à ce que la première face soit bien brune.
        duree_min: 5
        note: en deux fois, sans serrer
      - texte: Retourner, jusqu’à ce que le jus de la viande soit clair.
        duree_min: 4
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Laisser reposer sur la planche, puis couper en fines lanières.
        duree_min: 5
  - titre: Le montage
    duree_min: 10
    etapes:
      - texte: Mélanger {yaourt}, {ail-sauce} et {tahini}, jusqu’à ce que la sauce soit lisse.
        duree_min: 2
      - texte: Réchauffer {pain} dans la poêle, jusqu’à ce que le pain soit souple.
        duree_min: 2
      - texte: Étaler la sauce, ajouter le poulet, {tomate}, {cornichon} et {laitue}, puis rouler serré.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur pour le poulet cuit, sans le pain.
  - 2 mois au congélateur, cru dans sa marinade.
  - Pour réchauffer, 3 min à la poêle avec une cuillère d’eau.

si_ca_rate:
  - probleme: Le poulet rend de l’eau et ne grille pas.
    solution: "La poêle était trop pleine : cuisez en deux fois, à feu vif."
  - probleme: La viande est sèche.
    solution: Prenez du haut de cuisse, pas du blanc, et laissez-la reposer avant de couper.

remplacer:
  - de: yaourt
    vers: crème de soja et un filet de citron
    ratio: "1:1"
    effet: Sans lait. Contient du soja.
  - de: poulet
    vers: pois chiches cuits
    ratio: "800 g pour 500 g"
    effet: "Version sans viande : 25 min au four à 210 °C, avec les mêmes épices."

variantes:
  - nom: À l’assiette
    texte: Servez avec du riz, de la salade et la sauce à part.
  - nom: Au four
    texte: 25 min à 220 °C sur une plaque, puis 2 min sous le gril.

conseils:
  - "Un mélange prêt à l’emploi remplace les épices : 1 c. à soupe et demie pour 800 g."

sources:
  - titre: Chicken Shawarma (Middle Eastern)
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/chicken-sharwama-middle-eastern/
    niveau: B
    consulte_le: 2026-12-25
  - titre: John Achkar’s chicken shawarma, and his grandma’s
    auteur: Carla Henoud, L’Orient Today
    url: https://today.lorientlejour.com/cooking-food-lebanon/1485630/john-achkars-chicken-shawarma-and-his-grandmas.html
    niveau: B
    consulte_le: 2026-12-25
---

Dans la rue, la viande est empilée sur une broche verticale et coupée au couteau, au fur et à mesure qu’elle grille. À la maison, une poêle très chaude donne les mêmes bords bruns.

Les sources s’accordent sur le citron, la cardamome et une longue marinade. La version libanaise ajoute du tahini et se sert avec du toum, une crème d’ail à l’huile : ici, une sauce au yaourt et à l’ail la remplace, plus rapide.
