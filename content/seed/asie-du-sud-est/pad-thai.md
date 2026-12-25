---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pad-thai
langue: fr
titre: Pad thaï
nom_origine:
  texte: ผัดไทย
  transcription: phat thai
  langue: th
region: asie-du-sud-est
origine: [Thaïlande, Bangkok]
type: plat
statut: brouillon
accroche: Des nouilles de riz sautées, aigres-douces et salées, avec crevettes, tofu, œuf et cacahuètes.
portions: 2
preparation_min: 25
cuisson_min: 10
niveau: moyen
prix: 2
materiel: [wok ou grande poêle, petite casserole, saladier]
mots_cles: [pad thaï, nouilles, crevettes, Thaïlande, wok]

ingredients:
  - groupe: La sauce
    liste:
      - { id: cassonade, nom: sucre de palme ou cassonade, quantite: 35, unite: g }
      - { id: tamarin, nom: pâte de tamarin, quantite: 3, unite: c_soupe }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 2, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 3, unite: c_soupe }
  - groupe: Les nouilles
    liste:
      - { id: nouilles-de-riz, nom: nouilles de riz plates sèches, detail: 3 à 5 mm de large, quantite: 120, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: crevette, nom: crevette crue, pluriel: crevettes crues, detail: décortiquées, quantite: 10, unite: piece }
      - { id: echalote, nom: échalote, pluriel: échalotes, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: tofu, nom: tofu ferme, detail: en bâtonnets, quantite: 100, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: germes-de-soja, nom: germes de haricot mungo, quantite: 120, unite: g }
      - { id: ciboule, nom: ciboule ou tige de ciboulette chinoise, pluriel: ciboules ou tiges de ciboulette chinoise, detail: en tronçons, quantite: 4, unite: piece, regle: entier_ou_moitie }
  - groupe: Pour servir
    liste:
      - { id: cacahuete, nom: cacahuètes grillées, detail: concassées, quantite: 30, unite: g }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, detail: en quartiers, quantite: 1, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La préparation
    duree_min: 45
    etapes:
      - texte: Tremper {nouilles-de-riz} dans un saladier d’eau tiède, jusqu’à ce que les nouilles soient souples mais encore fermes.
        duree_min: 40
        note: puis égoutter
      - texte: Chauffer {cassonade}, {tamarin}, {sauce-poisson} et {eau} dans la petite casserole, jusqu’à ce que le sucre soit fondu.
        duree_min: 3
  - titre: Le wok
    duree_min: 10
    etapes:
      - texte: Saisir {crevette} dans le wok brûlant avec {huile-neutre}, jusqu’à ce que la chair soit rose et opaque.
        duree_min: 2
        note: puis réserver
      - texte: Sauter {echalote}, {ail} et {tofu} dans la même huile, jusqu’à ce que l’ail blondisse.
        duree_min: 2
      - texte: Ajouter les nouilles et la sauce en remuant sans arrêt, jusqu’à ce que la sauce soit absorbée.
        duree_min: 3
      - texte: Pousser les nouilles sur le côté, casser {oeuf} dans le wok et brouiller, jusqu’à ce que les œufs soient pris.
        duree_min: 1
      - texte: Ajouter {germes-de-soja}, {ciboule} et les crevettes, puis mélanger, jusqu’à ce que les germes soient chauds.
        duree_min: 1
      - texte: Servir aussitôt avec {cacahuete} et {citron-vert}.

conservation:
  - "1 jour au réfrigérateur. Les nouilles se raffermissent : réchauffez-les à la poêle avec un peu d’eau."
  - 1 mois au réfrigérateur pour la sauce seule, en bocal.

si_ca_rate:
  - probleme: Les nouilles font un paquet collant.
    solution: Elles ont trop trempé ou le wok était trop plein. Cuisinez deux portions à la fois, pas plus.
  - probleme: Les nouilles sont dures.
    solution: Ajoutez une cuillère d’eau et remuez encore une minute.

remplacer:
  - de: tamarin
    vers: jus de citron vert
    ratio: "3 c. à soupe pour 2 c. à soupe"
    effet: Plus vif, moins fruité. À ajouter hors du feu.
  - de: sauce poisson et crevettes
    vers: sauce soja et tofu en plus
    ratio: "1:1"
    effet: Version végétarienne, avec œuf. Contient du soja et du blé.
  - de: cacahuètes
    vers: noix de cajou, ou graines de sésame
    ratio: "1:1"
    effet: "Sans arachide, mais avec un autre allergène : fruits à coque ou sésame."

variantes:
  - nom: Au poulet
    texte: 200 g de blanc en lamelles à la place des crevettes, cuit à cœur.
  - nom: Comme à Bangkok
    texte: Ajoutez 1 c. à soupe de crevettes séchées et 2 c. à soupe de radis salé, avec l’ail.

conseils:
  - L’arachide et les crevettes sont des allergènes majeurs, qui peuvent provoquer des réactions graves. Prévenez vos invités.
  - "Préparez tout avant d’allumer le feu : au wok, tout va très vite."

sources:
  - titre: Authentic Pad Thai Recipe
    auteur: Pailin Chongchitnant, Hot Thai Kitchen
    url: https://hot-thai-kitchen.com/best-pad-thai
    niveau: A
    consulte_le: 2026-12-25
  - titre: Pad Thai
    auteur: Saveur, d’après le restaurant Thip Samai
    url: https://www.saveur.com/article/Recipes/Pad-Thai
    niveau: B
    consulte_le: 2026-12-25
---

Plat de rue le plus connu de Thaïlande, le pad thaï tient sur trois goûts : l’aigre du tamarin, le sucre de palme et le sel de la sauce poisson. Pas de ketchup, ni de sauce sirupeuse.

Les sources s’accordent sur ces trois goûts, le tofu, l’œuf, les germes et les cacahuètes. Crevettes séchées et radis salé, plus rares en France, passent ici en variante.
