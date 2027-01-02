---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: feijoada
langue: fr
titre: Feijoada
nom_origine:
  texte: Feijoada completa
  langue: pt
region: ameriques
origine: [Brésil]
type: plat
statut: brouillon
accroche: Des haricots noirs mijotés avec du porc fumé, servis avec du riz, du chou et de l’orange.
portions: 8
preparation_min: 40
cuisson_min: 150
niveau: moyen
prix: 2
materiel: [grande marmite, poêle, saladier]
mots_cles: [feijoada, Brésil, haricots noirs, porc, plat mijoté, plat national]

ingredients:
  - groupe: Les haricots et la viande
    liste:
      - { id: haricot-noir, nom: haricots noirs secs, quantite: 500, unite: g }
      - { id: eau, nom: eau, quantite: 2.5, unite: l }
      - { id: porc, nom: travers ou échine de porc, detail: en gros morceaux, quantite: 600, unite: g }
      - { id: saucisse-fumee, nom: saucisse fumée, detail: en rondelles, quantite: 400, unite: g }
      - { id: lardons, nom: lardons fumés, quantite: 200, unite: g }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 3, unite: piece }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 6, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
  - groupe: La farofa
    liste:
      - { id: farine-de-manioc, nom: farine de manioc, quantite: 150, unite: g }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }
  - groupe: Le service
    liste:
      - { id: riz, nom: riz blanc, quantite: 500, unite: g }
      - { id: chou-kale, nom: chou kale, detail: en fines lanières, quantite: 400, unite: g }
      - { id: huile-chou, lexique: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: orange, nom: orange, pluriel: oranges, detail: en tranches, quantite: 3, unite: piece }

temps:
  - titre: Le trempage
    duree_min: 720
    etapes:
      - texte: Couvrir {haricot-noir} d’eau froide pour la nuit, au réfrigérateur, jusqu’à ce que les haricots aient doublé.
        duree_min: 720
        note: jeter l’eau et rincer
  - titre: La cuisson
    duree_min: 150
    etapes:
      - texte: Couvrir les haricots avec {eau} et cuire à gros bouillons, jusqu’à ce que l’écume disparaisse.
        duree_min: 10
        note: écumer
      - texte: Ajouter {porc}, {lardons} et {laurier}, puis mijoter à couvert, jusqu’à ce que les haricots s’écrasent sous la langue.
        duree_min: 90
      - texte: Faire revenir {oignon} et {ail} dans {huile-neutre}, jusqu’à ce que l’oignon soit doré.
        duree_min: 8
      - texte: Écraser une louche de haricots dans la poêle, puis reverser le tout dans la marmite, jusqu’à ce que la sauce épaississe.
        duree_min: 5
      - texte: Ajouter {saucisse-fumee}, {sel} et {poivre-noir}, puis mijoter à découvert, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 30
  - titre: Les accompagnements
    duree_min: 25
    etapes:
      - texte: Cuire {riz}, jusqu’à ce que l’eau soit absorbée.
        duree_min: 15
      - texte: Dorer {farine-de-manioc} dans {beurre} en remuant, jusqu’à ce que la farine soit blonde et sente la noisette.
        duree_min: 5
      - texte: Sauter {chou-kale} dans {huile-chou}, jusqu’à ce que le chou soit tendre et encore bien vert.
        duree_min: 3
      - texte: Servir le tout avec {orange}.
        duree_min: 1

conservation:
  - "4 jours au réfrigérateur : elle est meilleure le lendemain."
  - "Le riz cuit à part : 1 jour, refroidi vite."
  - 3 mois au congélateur, sans les accompagnements.
  - Pour réchauffer, 15 min à feu doux avec un peu d’eau, bien chaude à cœur.

si_ca_rate:
  - probleme: Les haricots restent durs.
    solution: Ils étaient vieux, ou l’eau est très calcaire. Prolongez la cuisson, à couvert.
  - probleme: C’est trop salé.
    solution: "Les viandes fumées salent beaucoup : goûtez avant d’ajouter du sel, et servez plus de riz."

remplacer:
  - de: haricots secs
    vers: haricots noirs en boîte
    ratio: "500 g pour 1,2 kg"
    effet: "Prêt en 1 h : cuisez d’abord la viande seule."
  - de: porc et saucisse
    vers: courge, patate douce et paprika fumé
    ratio: "1:1"
    effet: "Version sans viande : 30 min avec les haricots cuits."
  - de: chou kale
    vers: épinards ou chou vert
    ratio: "1:1"
    effet: Plus tendre. Au Brésil, on prend de la couve.

variantes:
  - nom: Completa
    texte: Avec de la viande séchée, du pied et de l’oreille de porc, dessalés la veille.

conseils:
  - "Les haricots noirs mal cuits sont toxiques : jetez l’eau de trempage et faites-les bouillir fort 10 min avant de baisser le feu."

sources:
  - titre: Food Safari’s feijoada
    auteur: Edna Barzel, SBS Food
    url: https://www.sbs.com.au/food/recipe/food-safaris-feijoada/0qkf1fl26
    niveau: B
    consulte_le: 2026-12-25
  - titre: Feijoada completa
    auteur: Receiteria
    url: https://www.receiteria.com.br/receita/feijoada-completa/
    niveau: B
    consulte_le: 2026-12-25
  - titre: A história de que a feijoada nasceu na senzala tem pouca base documental
    auteur: Estado de Minas
    url: https://www.em.com.br/emfoco/2026/12/21/a-historia-de-que-a-feijoada-nasceu-na-senzala-tem-pouca-base-documental/
    niveau: B
    consulte_le: 2026-12-25
---

On raconte que des esclaves l’auraient inventée avec les restes de porc des maîtres. Aucun document de l’époque ne le montre. La première trace connue est la publicité d’un restaurant de Recife, dans la première moitié du XIXe siècle.

Les sources s’accordent sur les haricots noirs, plusieurs viandes fumées, et à côté la farofa, le chou et l’orange. L’une se sert de l’autocuiseur, l’autre d’un long mijotage. Cette fiche se passe des pieds et des oreilles, plus durs à trouver.
