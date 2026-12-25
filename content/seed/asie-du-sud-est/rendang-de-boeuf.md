---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: rendang-de-boeuf
langue: fr
titre: Rendang de bœuf
nom_origine:
  texte: Rendang daging
  langue: id
region: asie-du-sud-est
origine: [Indonésie, Sumatra, Malaisie]
type: plat
statut: brouillon
accroche: Du bœuf mijoté dans le lait de coco et les épices, jusqu’à ce que la sauce brunisse et enrobe la viande.
portions: 6
preparation_min: 30
cuisson_min: 180
niveau: moyen
prix: 2
materiel: [mixeur, cocotte ou wok, poêle, mortier]
mots_cles: [rendang, Indonésie, Malaisie, bœuf, lait de coco, ragoût, plat mijoté, fête]

ingredients:
  - groupe: La pâte d’épices
    liste:
      - { id: echalote, nom: échalote, pluriel: échalotes, quantite: 8, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, quantite: 20, unite: g }
      - { id: galanga, nom: galanga frais, quantite: 20, unite: g }
      - { id: piment-rouge, nom: piment rouge frais, pluriel: piments rouges frais, quantite: 4, unite: piece, regle: a_gouter }
      - { id: curcuma, nom: curcuma en poudre, quantite: 1, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 2, unite: c_cafe }
  - groupe: Le rendang
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: boeuf, nom: paleron ou gîte de bœuf, detail: en dés de 4 cm, quantite: 1.2, unite: kg }
      - { id: lait-de-coco, nom: lait de coco, quantite: 80, unite: cl }
      - { id: citronnelle, nom: tige de citronnelle, pluriel: tiges de citronnelle, detail: écrasées, quantite: 3, unite: piece }
      - { id: combava, nom: feuille de combava, pluriel: feuilles de combava, quantite: 6, unite: piece }
      - { id: cannelle-baton, lexique: cannelle, nom: bâton de cannelle, pluriel: bâtons de cannelle, quantite: 1, unite: piece }
      - { id: clou-de-girofle, nom: clou de girofle, pluriel: clous de girofle, quantite: 3, unite: piece }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: cassonade, nom: sucre de palme ou cassonade, quantite: 1, unite: c_soupe }
      - { id: tamarin, nom: pâte de tamarin, quantite: 1, unite: c_soupe }
  - groupe: Le kerisik
    liste:
      - { id: noix-de-coco-rapee, nom: noix de coco râpée, quantite: 50, unite: g }

temps:
  - titre: La pâte d’épices
    duree_min: 20
    etapes:
      - texte: Mixer {echalote}, {ail}, {gingembre}, {galanga}, {piment-rouge}, {curcuma} et {coriandre-en-poudre}, jusqu’à ce que la pâte soit fine.
        duree_min: 5
      - texte: Griller {noix-de-coco-rapee} à sec en remuant, jusqu’à ce qu’elle soit brun doré.
        duree_min: 5
      - texte: Piler la noix de coco, jusqu’à ce qu’elle devienne une pâte brune et huileuse.
        duree_min: 5
  - titre: Le mijotage
    duree_min: 150
    etapes:
      - texte: Frire la pâte d’épices dans {huile-neutre}, jusqu’à ce que l’huile se sépare.
        duree_min: 8
      - texte: Ajouter {boeuf}, {citronnelle}, {combava}, {cannelle-baton} et {clou-de-girofle}, jusqu’à ce que la viande soit enrobée.
        duree_min: 5
      - texte: Verser {lait-de-coco}, {sel}, {cassonade} et {tamarin}, puis mijoter à découvert, jusqu’à ce que la viande soit tendre et la sauce épaisse.
        duree_min: 120
        note: remuer toutes les 15 min
  - titre: La caramélisation
    duree_min: 30
    etapes:
      - texte: Ajouter la coco pilée et remuer souvent, jusqu’à ce que la sauce soit brun sombre et colle à la viande.
        duree_min: 25
      - texte: Retirer citronnelle, feuilles et cannelle avant de servir.
        duree_min: 2

conservation:
  - "5 jours au réfrigérateur : il est meilleur le lendemain."
  - 3 mois au congélateur.
  - Pour réchauffer, 10 min à feu doux avec 2 c. à soupe d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: La sauce reste liquide.
    solution: "C’est un kalio, l’étape d’avant : montez le feu et remuez sans arrêt."
  - probleme: La sauce est sèche et la viande dure.
    solution: Ajoutez 20 cl d’eau et prolongez de 30 min, à couvert.

remplacer:
  - de: bœuf
    vers: agneau
    ratio: "1:1"
    effet: Même temps, goût plus fort.
  - de: bœuf
    vers: jeune jacquier ou champignons
    ratio: "1:1"
    effet: "Version sans viande : 1 h de cuisson."
  - de: galanga
    vers: gingembre
    ratio: "20 g pour 15 g"
    effet: Moins camphré.

variantes:
  - nom: Kalio
    texte: "Arrêtez quand la sauce est encore crémeuse : prêt 30 min plus tôt."

conseils:
  - Servez avec du riz blanc et des concombres.

sources:
  - titre: Lamb, mutton or beef rendang
    auteur: Azimin Saini, Michelin Guide
    url: https://guide.michelin.com/en/article/dining-in/lamb-mutton-beef-rendang-recipe
    niveau: A
    consulte_le: 2026-12-25
  - titre: Beef rendang
    auteur: Russ Crandall, SBS Food
    url: https://www.sbs.com.au/food/recipe/beef-rendang/xbq7yp8zg
    niveau: B
    consulte_le: 2026-12-25
  - titre: How to make beef rendang, according to Petty Pandean-Elliott
    auteur: New Zealand Herald
    url: https://nzherald.co.nz/viva/food-drink/how-to-make-beef-rendang-according-to-petty-pandean-elliott/DDMNSZ3KA5H5JDUMKVYUFAS2XM
    niveau: A
    consulte_le: 2026-12-25
---

Le rendang vient des Minangkabau, à l’ouest de Sumatra. On le trouve cité dès 1550. La viande y représente les chefs de clan, la coco les intellectuels, le piment les religieux et les épices le reste du peuple.

Les sources s’accordent sur trois étapes : bouillir, mijoter, puis frire la viande dans l’huile de coco qui remonte. Le guide Michelin ajoute la coco grillée, comme en Malaisie : cette fiche aussi.
