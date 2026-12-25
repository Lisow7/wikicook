---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tacos-al-pastor
langue: fr
titre: Tacos al pastor
nom_origine:
  texte: Tacos al pastor
  langue: es
region: ameriques
origine: [Mexico, Mexique]
type: plat
statut: brouillon
accroche: Du porc mariné au piment et à l’achiote, grillé avec de l’ananas, dans des tortillas de maïs.
portions: 4
preparation_min: 35
cuisson_min: 20
niveau: moyen
prix: 2
materiel: [mixeur, poêle en fonte ou à fond épais, torchon propre]
mots_cles: [tacos, al pastor, Mexique, porc, ananas, maïs, street food]

ingredients:
  - groupe: La viande marinée
    liste:
      - { id: porc, nom: échine de porc, detail: en tranches fines, quantite: 800, unite: g }
      - { id: piment-rouge-seche, nom: piment guajillo séché, pluriel: piments guajillo séchés, detail: épépinés, quantite: 3, unite: piece, regle: a_gouter }
      - { id: achiote, nom: pâte d’achiote, quantite: 2, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: vinaigre, nom: vinaigre de cidre, quantite: 3, unite: c_soupe }
      - { id: cumin, nom: cumin en poudre, quantite: 1, unite: c_cafe }
      - { id: origan, nom: origan séché, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: ananas, nom: ananas frais, detail: en tranches, quantite: 400, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
  - groupe: Le service
    liste:
      - { id: tortilla-de-mais, nom: tortilla de maïs, pluriel: tortillas de maïs, quantite: 12, unite: piece }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché finement, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 20, unite: g }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, detail: en quartiers, quantite: 2, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La marinade
    duree_min: 140
    etapes:
      - texte: Tremper {piment-rouge-seche} dans un bol d’eau bouillante, jusqu’à ce que les piments soient souples.
        duree_min: 15
        note: puis égoutter
      - texte: Mixer les piments, {achiote}, {ail}, {vinaigre}, {cumin}, {origan}, {sel} et une tranche d’ananas, jusqu’à obtenir une pâte lisse.
        duree_min: 3
      - texte: Enrober {porc} et laisser mariner au réfrigérateur, une nuit au plus.
        duree_min: 120
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Griller {ananas} dans la poêle très chaude, sans huile, jusqu’à ce que les tranches soient marquées de brun.
        duree_min: 4
      - texte: Saisir la viande dans {huile-neutre}, en deux fois, jusqu’à ce que les bords soient bruns et croustillants.
        duree_min: 8
      - texte: Hacher la viande et l’ananas au couteau, puis repasser 1 min à la poêle avec le jus.
        duree_min: 4
  - titre: Le service
    duree_min: 5
    etapes:
      - texte: Réchauffer {tortilla-de-mais} dans une poêle sèche, jusqu’à ce que les tortillas soient souples.
        duree_min: 3
        note: les garder dans un torchon
      - texte: Garnir de viande et d’ananas, puis ajouter {oignon}, {coriandre} et {citron-vert}.
        duree_min: 2

conservation:
  - 3 jours au réfrigérateur pour la viande cuite.
  - 2 mois au congélateur, crue dans sa marinade sans ananas.
  - Pour réchauffer, 3 min dans une poêle bien chaude.

si_ca_rate:
  - probleme: La viande est molle et pâteuse.
    solution: "L’ananas frais l’attendrit trop : pas plus d’une nuit de marinade."
  - probleme: Les tortillas cassent.
    solution: "Elles étaient froides ou sèches : réchauffez-les au dernier moment."

remplacer:
  - de: pâte d’achiote
    vers: paprika doux et une pincée de curcuma
    ratio: "1:1"
    effet: Couleur proche, goût moins terreux.
  - de: échine de porc
    vers: hauts de cuisse de poulet
    ratio: "1:1"
    effet: Plus doux, même temps de cuisson.
  - de: piments guajillo
    vers: piment d’Espelette ou paprika fumé
    ratio: "3 piments pour 2 c. à café"
    effet: Moins fruité, sans trempage.

variantes:
  - nom: Au four
    texte: Enfilez la viande et l’ananas sur des brochettes, 15 min à 220 °C.
  - nom: Aux champignons
    texte: Remplacez la viande par 800 g de pleurotes, marinés 30 min.

conseils:
  - Servez avec une sauce piquante verte ou rouge.

sources:
  - titre: "Tacos al pastor : receta de cocina mexicana"
    auteur: Carmen Tía Alia, Directo al Paladar
    url: https://www.directoalpaladar.com/videos-recetas/tacos-al-pastor-receta-cocina-mexicana-video
    niveau: B
    consulte_le: 2026-12-25
  - titre: Receta de tacos al pastor
    auteur: Paloma García Castillejos, Grupo Animal
    url: https://grupoanimal.mx/gastronomia/video/receta-tacos-al-pastor
    niveau: B
    consulte_le: 2026-12-25
---

Dans les taquerias, la viande tourne sur une broche verticale, le « trompo », comme un kebab, avec un ananas au sommet.

Les sources s’accordent sur le porc, l’achiote, le vinaigre et l’ananas. L’une utilise des piments entiers, l’autre du piment en poudre. À la maison, une poêle très chaude remplace la broche.
