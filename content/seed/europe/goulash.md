---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: goulash
langue: fr
titre: Goulash hongrois
nom_origine:
  texte: gulyásleves
  langue: hu
region: europe
origine: [Hongrie]
type: plat
statut: brouillon
accroche: Une soupe-repas au bœuf, au paprika et aux pommes de terre, telle qu’on la sert en Hongrie.
portions: 6
preparation_min: 25
cuisson_min: 130
niveau: facile
prix: 2
materiel: [cocotte avec couvercle, cuillère en bois]
mots_cles: [goulash, gulyás, paprika, soupe, bœuf]

ingredients:
  - groupe: La viande
    liste:
      - { id: huile-neutre, nom: saindoux ou huile neutre, quantite: 2, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: "gros, hachés", quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: paprika, nom: paprika doux de Hongrie, quantite: 2, unite: c_soupe }
      - { id: boeuf, nom: bœuf à braiser, detail: "jarret ou paleron, en cubes de 2 cm", quantite: 800, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: carvi, nom: graines de carvi, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau, quantite: 1.5, unite: l }
  - groupe: Les légumes
    liste:
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en rondelles, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: poivron, nom: poivron jaune ou vert, pluriel: poivrons jaunes ou verts, detail: en dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: pomme-de-terre, nom: pommes de terre, detail: "à chair ferme, en cubes", quantite: 500, unite: g }

temps:
  - titre: La viande
    duree_min: 85
    etapes:
      - texte: Faire suer {oignon} dans la cocotte avec {huile-neutre}, jusqu’à ce que les oignons soient fondants, sans colorer.
        duree_min: 10
      - texte: Retirer la cocotte du feu, puis ajouter {paprika} en remuant.
        note: sur le feu, il brûle et devient amer
      - texte: Ajouter {boeuf} et remettre sur le feu, jusqu’à ce que la viande ne soit plus rouge.
        duree_min: 5
      - texte: Ajouter {ail}, {carvi}, {sel} et un verre d’eau, puis couvrir et mijoter à feu doux, jusqu’à ce que la viande soit presque tendre.
        duree_min: 70
        note: rajouter un peu d’eau si le fond attache
  - titre: Les légumes
    duree_min: 40
    etapes:
      - texte: Ajouter {carotte}, {poivron}, {tomate} et {eau}, puis mijoter, jusqu’à ce que les carottes commencent à s’attendrir.
        duree_min: 15
      - texte: Ajouter {pomme-de-terre}, jusqu’à ce que les pommes de terre s’écrasent sous la fourchette.
        duree_min: 20
      - texte: Goûter, ajuster le sel et laisser reposer hors du feu.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, meilleur le lendemain.
  - 3 mois au congélateur, sans les pommes de terre.

si_ca_rate:
  - probleme: Le goût est amer.
    solution: "Le paprika a brûlé. Il n’y a pas de remède : ajoutez-le toujours hors du feu."
  - probleme: C’est trop liquide.
    solution: C’est une soupe, c’est normal. Pour l’épaissir, écrasez quelques pommes de terre.

remplacer:
  - de: bœuf à braiser
    vers: champignons et haricots rouges cuits
    ratio: "800 g pour 400 g de chaque"
    effet: "Version végétarienne : 20 min de mijotage suffisent avant les légumes."
  - de: carvi
    vers: cumin
    ratio: "1:1"
    effet: Parfum plus chaud, différent mais agréable.

variantes:
  - nom: Pörkölt
    texte: "Le ragoût épais que beaucoup appellent goulash hors de Hongrie : même base, très peu d’eau et sans pommes de terre."
  - nom: Csipetke
    texte: De petites pâtes pincées (1 œuf, 100 g de farine, sel), cuites 5 min dans la soupe.

conseils:
  - "Un paprika de moins d’un an change tout : vieux, il perd sa couleur et son goût."

sources:
  - titre: "Soupe goulash hongroise : la vraie recette"
    auteur: Korponai Gyula, Hungary Unlocked
    url: https://hungaryunlocked.com/fr/soupe-goulash-hongroise-recette/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Hungarian Goulash
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/hungarian-goulash/
    niveau: B
    consulte_le: 2026-12-25
---

« Gulyás » désignait d’abord le gardien de troupeau, puis la soupe qu’il cuisait dans son chaudron. Elle est inscrite au registre des Hungarikums, les fiertés nationales hongroises.

Les sources s’accordent sur le bœuf, l’oignon, beaucoup de paprika, le carvi et les pommes de terre, sans farine ni crème. Cette fiche suit la version hongroise, plus proche d’une soupe que d’un ragoût.
