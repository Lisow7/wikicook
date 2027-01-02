---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: hamburger
langue: fr
titre: Hamburger
region: ameriques
origine: [États-Unis]
type: plat
statut: brouillon
accroche: Un steak épais et juteux, du cheddar fondu, de la salade et des oignons dans un pain grillé.
portions: 4
preparation_min: 15
cuisson_min: 15
niveau: facile
prix: 2
materiel: [poêle en fonte ou à fond épais, spatule]
mots_cles: [hamburger, burger, bœuf haché, cheddar, États-Unis, rapide]

ingredients:
  - groupe: Les steaks
    liste:
      - { id: boeuf-hache, nom: bœuf haché à 15 % de gras, quantite: 600, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 4, unite: pincee, regle: a_gouter }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_cafe }
      - { id: cheddar, nom: tranche de cheddar, pluriel: tranches de cheddar, quantite: 4, unite: piece }
  - groupe: Le montage
    liste:
      - { id: pain-a-burger, nom: pain à burger, pluriel: pains à burger, quantite: 4, unite: piece }
      - { id: beurre, nom: beurre, quantite: 20, unite: g }
      - { id: ketchup, nom: ketchup, quantite: 4, unite: c_soupe }
      - { id: moutarde, nom: moutarde de Dijon, quantite: 2, unite: c_cafe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en rondelles fines, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en tranches, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: cornichon, nom: cornichon, pluriel: cornichons, detail: en lamelles, quantite: 4, unite: piece }
      - { id: laitue, nom: feuille de laitue, pluriel: feuilles de laitue, quantite: 4, unite: piece }

temps:
  - titre: Les steaks
    duree_min: 15
    etapes:
      - texte: Former quatre galettes avec {boeuf-hache}, un peu plus larges que les pains, et creuser le centre avec le pouce.
        duree_min: 5
        note: tasser le moins possible
      - texte: Saler et poivrer les deux faces avec {sel} et {poivre-noir}, juste avant de cuire.
        duree_min: 1
      - texte: Saisir dans la poêle très chaude avec {huile-neutre}, jusqu’à ce qu’une croûte brune se forme.
        duree_min: 4
      - texte: Retourner, poser {cheddar} et finir la cuisson, jusqu’à ce que le jus soit clair et le fromage fondu.
        duree_min: 4
        note: "avec une sonde : 71 °C au centre"
  - titre: Le montage
    duree_min: 10
    etapes:
      - texte: Beurrer {pain-a-burger} avec {beurre} et griller côté mie, jusqu’à ce que la mie soit dorée.
        duree_min: 2
      - texte: Étaler {ketchup} et {moutarde}, puis empiler {laitue}, le steak, {tomate}, {oignon} et {cornichon}.
        duree_min: 5

conservation:
  - 1 jour au réfrigérateur pour les steaks crus, séparés par du papier cuisson.
  - 2 mois au congélateur pour les steaks crus.

si_ca_rate:
  - probleme: Le steak gonfle en boule.
    solution: "Creusez le centre avant la cuisson : il se remet à plat en cuisant."
  - probleme: Le steak est sec.
    solution: La viande était trop maigre, ou écrasée à la spatule. Visez 15 à 20 % de gras.

remplacer:
  - de: bœuf haché
    vers: galette de haricots rouges et de flocons d’avoine
    ratio: "1:1"
    effet: "Version sans viande, plus fragile : retournez-la une seule fois. L’avoine contient du gluten."
  - de: cheddar
    vers: comté ou bleu
    ratio: "1:1"
    effet: Plus marqué, fond aussi bien.
  - de: pain à burger
    vers: pain de campagne grillé
    ratio: "1 pain pour 2 tranches"
    effet: Plus ferme et plus croustillant.

variantes:
  - nom: Smash burger
    texte: Faites huit petites boules, écrasez-les très fin dès qu’elles touchent la poêle, 1 min 30 par face.

conseils:
  - "Pour les enfants, les femmes enceintes et les personnes âgées ou fragiles, cuisez le steak haché à cœur : 71 °C, sans partie rose."

sources:
  - titre: Classic Beef Burgers
    auteur: America’s Test Kitchen
    url: https://www.americastestkitchen.com/recipes/12854-classic-beef-burgers
    niveau: B
    consulte_le: 2026-12-25
  - titre: American Hamburger Recipe
    auteur: Linda Stradley, What’s Cooking America
    url: https://whatscookingamerica.net/sandwich/americanhamburger.htm
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Infections alimentaires à E. coli : comment protéger davantage de consommateurs ?"
    auteur: Anses, Santé.fr
    url: https://www.sante.fr/infections-alimentaires-e-coli-comment-proteger-davantage-de-consommateurs
    niveau: A
    consulte_le: 2026-12-25
---

Aux États-Unis, chaque région a ses garnitures, et chaque famille son avis sur l’oignon, cru ou grillé.

Les sources s’accordent sur 150 à 170 g de viande par personne, peu travaillée, avec un creux au centre. Elles diffèrent sur la cuisson : l’une accepte un cœur rosé, l’autre demande 71 °C. Cette fiche suit l’Anses et cuit à cœur.
