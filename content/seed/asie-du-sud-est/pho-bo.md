---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pho-bo
langue: fr
titre: Phở au bœuf
nom_origine:
  texte: phở bò
  langue: vi
region: asie-du-sud-est
origine: [Vietnam, Hanoï]
type: plat
statut: brouillon
accroche: Un bouillon de bœuf clair et parfumé, des nouilles de riz, de fines tranches de bœuf et des herbes.
portions: 6
preparation_min: 40
cuisson_min: 220
niveau: moyen
prix: 3
materiel: [très grande marmite, écumoire, passoire fine, poêle]
mots_cles: [phở, pho, soupe, Vietnam, nouilles, bœuf]

ingredients:
  - groupe: Le bouillon
    liste:
      - { id: os, lexique: boeuf, nom: os de bœuf à moelle et à viande, quantite: 2, unite: kg }
      - { id: gite, lexique: boeuf, nom: gîte ou poitrine de bœuf, detail: en un morceau, quantite: 800, unite: g }
      - { id: eau, nom: eau, quantite: 4, unite: l }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: coupés en deux, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: coupé en deux dans la longueur, quantite: 100, unite: g }
      - { id: badiane, nom: étoile de badiane, pluriel: étoiles de badiane, quantite: 6, unite: piece }
      - { id: cannelle, nom: bâton de cannelle, pluriel: bâtons de cannelle, quantite: 1, unite: piece }
      - { id: clou-de-girofle, nom: clou de girofle, pluriel: clous de girofle, quantite: 3, unite: piece }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: c_soupe, regle: a_gouter }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 3, unite: c_soupe }
  - groupe: Les bols
    liste:
      - { id: nouilles-de-riz, nom: nouilles de riz plates sèches, quantite: 400, unite: g }
      - { id: boeuf, nom: rumsteck cru, detail: en tranches très fines, quantite: 250, unite: g }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: émincées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: germes-de-soja, nom: germes de haricot mungo, quantite: 150, unite: g }
      - { id: basilic-thai, nom: feuilles de basilic thaï, quantite: 30, unite: g }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, detail: en quartiers, quantite: 2, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: Le bouillon
    duree_min: 225
    etapes:
      - texte: Mettre {os} dans la marmite, couvrir d’eau froide et faire bouillir 5 min, jusqu’à ce que l’écume remonte.
        duree_min: 10
        note: "puis jeter l’eau et rincer les os : c’est ce qui rend le bouillon clair"
      - texte: Griller {oignon} et {gingembre} à sec dans la poêle, jusqu’à ce que les faces coupées soient noircies.
        duree_min: 10
      - texte: Griller {badiane}, {cannelle} et {clou-de-girofle} dans la même poêle, jusqu’à ce que ça embaume.
        duree_min: 2
      - texte: Mettre les os, {gite}, l’oignon, le gingembre, les épices, {sucre}, {sel} et {eau} dans la marmite, puis laisser frémir à découvert, jusqu’à ce que la viande soit tendre.
        duree_min: 180
        note: écumer de temps en temps, sans laisser bouillir fort
      - texte: Retirer la viande, filtrer le bouillon, ajouter {sauce-poisson} et goûter.
        duree_min: 10
        note: le bouillon seul doit sembler un peu trop salé
  - titre: Les bols
    duree_min: 15
    etapes:
      - texte: Cuire {nouilles-de-riz} selon le paquet, jusqu’à ce que les nouilles soient souples.
        duree_min: 8
        note: puis rincer à l’eau chaude
      - texte: Répartir les nouilles, la viande cuite en tranches et {boeuf} dans les bols.
        duree_min: 5
      - texte: Verser le bouillon à gros bouillons sur la viande crue, jusqu’à ce que les tranches ne soient plus rouges.
        duree_min: 1
      - texte: Parsemer avec {ciboule}, puis servir avec {germes-de-soja}, {basilic-thai} et {citron-vert}.
        duree_min: 1

conservation:
  - 3 jours au réfrigérateur pour le bouillon, sans les nouilles.
  - 3 mois au congélateur pour le bouillon.

si_ca_rate:
  - probleme: Le bouillon est trouble.
    solution: Il a bouilli trop fort. Le goût est intact ; filtrez-le dans un linge.
  - probleme: Le bouillon est fade.
    solution: Laissez-le réduire à découvert, puis ajoutez de la sauce poisson.

remplacer:
  - de: os et viande de bœuf
    vers: cuisses de poulet
    ratio: "2,8 kg pour 1,5 kg"
    effet: "Le phở gà, au poulet : 1 h 30 de frémissement suffit."
  - de: sauce poisson
    vers: sauce soja claire
    ratio: "1:1"
    effet: Goût différent. Contient du soja et du blé.

variantes:
  - nom: À la mode du Sud
    texte: Servi avec plus d’herbes, des germes crus, du piment frais et de la sauce hoisin à côté.

conseils:
  - Pour une femme enceinte, un jeune enfant ou une personne fragile, plongez les tranches de bœuf et les germes 1 min dans le bouillon à gros bouillons, jusqu’à ce que rien ne soit cru.
  - "Placez le rumsteck 20 min au congélateur : il se tranche bien plus finement."

sources:
  - titre: Vietnamese Pho recipe
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/vietnamese-pho/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pho bò (Beef Noodle Soup)
    auteur: Charles Phan, James Beard Foundation
    url: https://www.jamesbeard.org/recipes/pho-b-beef-noodle-soup
    niveau: A
    consulte_le: 2026-12-25
---

Le phở se mange à toute heure au Vietnam, et d’abord au petit déjeuner. Tout se joue dans le bouillon : des os blanchis, de l’oignon et du gingembre brûlés, de la badiane et de la cannelle.

Les sources s’accordent sur cette méthode et sur la sauce poisson, pas sur la durée, de 3 h à 5 h. Cette fiche choisit 3 h, avec un morceau de viande qui parfume le bouillon puis garnit les bols.
