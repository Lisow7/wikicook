---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: taboule
langue: fr
titre: Taboulé libanais
nom_origine:
  texte: تبولة
  transcription: tabbūla
  langue: ar
region: moyen-orient
origine: [Liban]
type: entree
statut: brouillon
accroche: Une salade d’herbes avant tout, beaucoup de persil, un peu de boulgour, de la tomate, du citron et de l’huile d’olive.
portions: 4
preparation_min: 30
cuisson_min: 0
niveau: facile
prix: 1
materiel: [couteau bien aiguisé, planche, passoire fine, saladier]
mots_cles: [taboulé, tabbouleh, persil, boulgour, mezzé, végan, été]

ingredients:
  - groupe: Le taboulé
    liste:
      - { id: boulgour, nom: boulgour fin, quantite: 60, unite: g }
      - { id: persil-plat, nom: persil plat, detail: 2 gros bouquets, quantite: 150, unite: g }
      - { id: menthe, nom: menthe fraîche, detail: un demi-bouquet, quantite: 20, unite: g }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: fermes, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: oignon, nom: petit oignon, pluriel: petits oignons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: citron, nom: citron, pluriel: citrons, detail: pressés, quantite: 2, unite: piece, regle: a_gouter }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 4, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: pincee, regle: a_gouter }

temps:
  - titre: Le taboulé
    duree_min: 30
    etapes:
      - texte: Rincer {boulgour} dans la passoire fine, puis le laisser gonfler au frais sans eau, jusqu’à ce qu’il soit tendre sous la dent.
        duree_min: 15
        note: le boulgour fin ne se cuit pas
      - texte: Laver et sécher soigneusement {persil-plat} et {menthe}, jusqu’à ce que les feuilles soient bien sèches.
        duree_min: 5
        note: mouillées, elles noircissent et rendent le taboulé aqueux
      - texte: Effeuiller les herbes et les hacher très finement au couteau, jusqu’à obtenir de fines lanières, sans les écraser.
        duree_min: 8
      - texte: Couper {tomate} en petits dés et ciseler {oignon} très finement.
        duree_min: 4
      - texte: Mélanger dans le saladier les herbes, les tomates, l’oignon et le boulgour avec {citron}, {huile-d-olive} et {poivre-noir}, jusqu’à ce que tout soit bien enrobé.
        duree_min: 1
      - texte: Saler avec {sel} juste avant de servir, puis goûter, jusqu’à ce que le citron domine sans piquer.

conservation:
  - Il se mange le jour même. Le lendemain, les herbes ont foncé et la tomate a rendu son eau.
  - Préparez les herbes à l’avance si besoin, mais assaisonnez au dernier moment.

si_ca_rate:
  - probleme: Le taboulé baigne dans le jus.
    solution: Le sel a été ajouté trop tôt, ou les tomates étaient trop juteuses. Égouttez et salez à la dernière minute.
  - probleme: Les herbes sont noires et écrasées.
    solution: Elles étaient mouillées ou le couteau ne coupait pas assez. Séchez-les bien et utilisez une lame bien aiguisée.

remplacer:
  - de: boulgour fin
    vers: semoule de blé fine
    ratio: "1:1"
    effet: Texture plus douce, moins de goût de céréale.
  - de: boulgour
    vers: quinoa cuit et refroidi
    ratio: "60 g de boulgour pour 120 g de quinoa cuit"
    effet: Version sans gluten.

variantes:
  - nom: Feuilles pour servir
    texte: Au Liban, on le sert avec des feuilles de laitue romaine, de vigne ou de chou tendre, qui servent de cuillères.
  - nom: Menthe séchée
    texte: Une cuillère de menthe séchée renforce le parfum quand la menthe fraîche manque de goût.

conseils:
  - "Le taboulé libanais est vert, pas jaune : c’est une salade de persil avec un peu de boulgour, et non une salade de semoule."

sources:
  - titre: Recette du taboulé
    auteur: La rédaction du Routard
    url: https://www.routard.com/contenu-dossier/cid139307-recette-du-taboule.html
    niveau: B
    consulte_le: 2026-12-17
  - titre: Recette du taboulé libanais traditionnel
    auteur: Benjamin Ligeon, L’île aux épices
    url: https://ileauxepices.com/blog/2013/01/07/recette-du-taboule-libanais-traditionnel/wpid679/
    niveau: C
    consulte_le: 2026-12-17
---

Le taboulé était d’abord une simple salade de boulgour au citron, à l’huile d’olive et aux herbes du jardin. Le persil et la menthe ont pris de plus en plus de place, et la tomate est arrivée plus tard. C’est aujourd’hui la salade libanaise par excellence, servie en mezzé ; le Liban lui consacre une journée nationale, le premier samedi de juillet.

Les sources s’accordent sur l’essentiel : beaucoup de persil, de la menthe, de la tomate, de l’oignon, peu de boulgour fin trempé, du citron et de l’huile d’olive. Elles divergent sur le trempage du boulgour, dans l’eau ou simplement rincé ; cette fiche retient le rinçage, qui garde la salade sèche.
