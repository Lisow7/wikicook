---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: guacamole
langue: fr
titre: Guacamole
nom_origine:
  texte: guacamole
  langue: es
region: ameriques
origine: [Mexique]
type: entree
statut: brouillon
accroche: Avocats mûrs écrasés au mortier avec oignon, piment vert, coriandre et citron vert, à manger aussitôt.
portions: 4
preparation_min: 15
cuisson_min: 0
niveau: facile
prix: 2
materiel: [mortier (molcajete) ou saladier et fourchette, couteau]
mots_cles: [guacamole, avocat, Mexique, apéritif, végan, sans cuisson]

ingredients:
  - groupe: Le guacamole
    liste:
      - { id: oignon, nom: oignon blanc, pluriel: oignons blancs, elision: true, detail: finement haché, quantite: 0.25, unite: piece }
      - { id: piment-vert, nom: piment vert, pluriel: piments verts, detail: "serrano ou jalapeño, haché", quantite: 1, unite: piece, regle: a_gouter }
      - { id: coriandre, nom: coriandre fraîche, detail: hachée, quantite: 3, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, detail: pressé, quantite: 1, unite: piece, regle: a_gouter }
      - { id: avocat, nom: avocat bien mûr, pluriel: avocats bien mûrs, elision: true, quantite: 3, unite: piece, regle: entier_ou_moitie }
  - groupe: Pour servir
    liste:
      - { id: tomate, nom: tomate, pluriel: tomates, detail: "épépinée, en dés", quantite: 1, unite: piece, regle: entier_ou_moitie, facultatif: true }

temps:
  - titre: Le guacamole
    duree_min: 15
    etapes:
      - texte: Écraser au mortier {oignon}, {piment-vert}, {sel} et la moitié de {coriandre}, jusqu’à obtenir une pâte grossière.
        duree_min: 4
      - texte: Couper {avocat} en deux, ôter le noyau et prélever la chair à la cuillère.
        duree_min: 3
      - texte: Ajouter l’avocat et {citron-vert}, puis écraser, jusqu’à la texture voulue, avec quelques morceaux.
        duree_min: 3
      - texte: Mêler le reste de coriandre et {tomate} à la fourchette, puis ajuster le sel et le citron.
        duree_min: 1
      - texte: Servir aussitôt, avec des chips de maïs (totopos).

conservation:
  - À manger dans l’heure. Sinon, quelques heures au réfrigérateur, un film posé au contact.

si_ca_rate:
  - probleme: Le guacamole noircit.
    solution: Grattez la surface brune, ajoutez du citron vert et couvrez au contact.
  - probleme: Il est fade.
    solution: Ajoutez du sel et du citron vert, petit à petit.
  - probleme: Les avocats sont durs.
    solution: Ils ne sont pas mûrs. Laissez-les 2 à 3 jours à température ambiante, dans un sac en papier avec une pomme.

remplacer:
  - de: piment serrano
    vers: piment de Cayenne
    ratio: "1 piment pour 1 pincée"
    effet: Le piquant sans le goût végétal.
  - de: oignon blanc
    vers: ciboule
    ratio: "¼ d’oignon pour 2 ciboules"
    effet: Plus doux.

variantes:
  - nom: Sans tomate
    texte: "Fréquent au Mexique : la tomate rend le guacamole plus aqueux."
  - nom: Plus doux
    texte: Épépinez le piment avant de le hacher.

conseils:
  - Le mortier donne la meilleure texture ; le mixeur la rend trop lisse.
  - Un avocat mûr cède un peu sous le pouce, près de la queue.

sources:
  - titre: Our most popular guacamole recipe ever
    auteur: Roberto Santibáñez, Saveur
    url: https://www.saveur.com/classic-guacamole-recipe/
    niveau: B
    consulte_le: 2026-12-17
  - titre: Cómo hacer guacamole casero, la receta mexicana más sencilla y auténtica
    auteur: Pakus, Directo al Paladar
    url: https://www.directoalpaladar.com/recetas-vegetarianas/como-hacer-guacamole-en-casa-receta
    niveau: B
    consulte_le: 2026-12-17
---

Au Mexique, on broie d’abord l’oignon, le piment, la coriandre et le sel au molcajete, le mortier de pierre volcanique, avant d’y écraser l’avocat.

Les sources s’accordent sur tous les ingrédients, sauf la tomate ; cette fiche la propose en facultatif, à la fin.
