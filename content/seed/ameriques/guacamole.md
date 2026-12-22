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
      - texte: Écraser au mortier {oignon}, {piment-vert}, la moitié de {coriandre} et {sel}, jusqu’à obtenir une pâte grossière et parfumée.
        duree_min: 4
      - texte: Couper {avocat} en deux, retirer le noyau et prélever la chair à la cuillère, en gros morceaux.
        duree_min: 3
      - texte: Ajouter l’avocat et {citron-vert} dans le mortier, puis écraser, jusqu’à la texture voulue, en gardant quelques morceaux.
        duree_min: 3
      - texte: Ajouter le reste de coriandre et {tomate}, puis mélanger délicatement à la fourchette. Goûter et ajuster le sel et le citron.
        duree_min: 1
      - texte: Servir tout de suite, avec des chips de maïs (totopos).

conservation:
  - Il se mange dans l’heure. Pour le garder un peu, posez un film alimentaire au contact de la surface et mettez-le au réfrigérateur, quelques heures au plus.

si_ca_rate:
  - probleme: Le guacamole noircit.
    solution: L’avocat s’oxyde à l’air. Grattez la surface brune, ajoutez du citron vert et couvrez au contact.
  - probleme: Il est fade.
    solution: Salez et ajoutez du citron vert, petit à petit, en goûtant.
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
    texte: Beaucoup de cuisiniers mexicains la laissent de côté ; elle rend le guacamole plus aqueux.
  - nom: Plus doux
    texte: Épépinez le piment pour un guacamole moins piquant.

conseils:
  - Un mortier donne la meilleure texture. Un mixeur la rend trop lisse.
  - Un avocat est mûr quand il cède légèrement sous le pouce, près de la queue.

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

Le guacamole est une préparation mexicaine à base d’avocat écrasé. La méthode traditionnelle broie d’abord l’oignon, le piment, la coriandre et le sel au molcajete, le mortier de pierre volcanique, avant d’y écraser l’avocat.

Les sources s’accordent sur l’avocat, l’oignon blanc, le piment serrano, la coriandre, le citron vert et le sel. Elles divergent sur la tomate ; cette fiche la propose en facultatif, ajoutée à la fin.
