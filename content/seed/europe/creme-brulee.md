---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: creme-brulee
langue: fr
titre: Crème brûlée à la vanille
region: europe
origine: [France]
type: dessert
statut: brouillon
accroche: Une crème à la vanille, froide et tendre, sous une couche de caramel qui craque.
portions: 6
preparation_min: 20
cuisson_min: 65
niveau: moyen
prix: 1
materiel: [saladier, fouet, passoire fine, six plats à crème brûlée, chalumeau de cuisine]
mots_cles: [crème brûlée, vanille, dessert, caramel, France, sans farine]

ingredients:
  - groupe: La crème
    liste:
      - { id: creme, nom: crème liquide entière, quantite: 50, unite: cl }
      - { id: lait, nom: lait entier, quantite: 25, unite: cl }
      - { id: vanille, nom: extrait de vanille, quantite: 2, unite: c_cafe }
      - { id: oeuf, nom: jaune d’œuf, pluriel: jaunes d’œufs, quantite: 6, unite: piece }
      - { id: sucre, nom: sucre, quantite: 90, unite: g }
  - groupe: Le caramel
    liste:
      - { id: cassonade, nom: cassonade, quantite: 60, unite: g }

temps:
  - titre: La crème
    duree_min: 80
    etapes:
      - texte: Chauffer {creme}, {lait} et {vanille}, jusqu’à ce que la surface fume.
        duree_min: 5
        note: sans laisser bouillir
      - texte: Mélanger {oeuf} et {sucre} au fouet, jusqu’à ce que le sucre soit fondu.
        duree_min: 3
        note: sans faire mousser
      - texte: Verser la crème chaude en filet sur les jaunes, puis filtrer.
        duree_min: 3
      - texte: Verser dans les plats et cuire au four à 100 °C, jusqu’à ce que le bord soit pris et que le centre tremble encore.
        duree_min: 60
  - titre: Le froid
    duree_min: 240
    etapes:
      - texte: Laisser refroidir, puis mettre au réfrigérateur 4 h au moins.
        duree_min: 240
  - titre: Le caramel
    duree_min: 5
    etapes:
      - texte: Éponger la surface et couvrir avec {cassonade}, en couche fine et égale.
        duree_min: 2
      - texte: Brûler au chalumeau, jusqu’à ce que le sucre soit ambré et bouillonne.
        duree_min: 3
        note: servir dans les 15 min

conservation:
  - 2 jours au réfrigérateur, sans le caramel.
  - "Ne se congèle pas : la crème rend de l’eau."

si_ca_rate:
  - probleme: La crème a de petits trous.
    solution: "Le four était trop chaud : au-dessus de 110 °C, l’œuf coagule en grains."
  - probleme: Le caramel est mou.
    solution: Il a attendu trop longtemps, ou la crème était humide. Épongez, brûlez, servez.

remplacer:
  - de: vanille
    vers: zeste d’une orange et cannelle
    ratio: "1:1"
    effet: Dans l’esprit de la crème catalane.
  - de: chalumeau
    vers: gril du four très chaud, 2 min
    effet: "Moins net, et la crème tiédit : remettez-la au frais 10 min."

variantes:
  - nom: Au café
    texte: Ajoutez 2 c. à café de café soluble dans la crème chaude.

conseils:
  - "Gardez les blancs d’œufs : 1 mois au congélateur, pour une mousse ou des meringues."

sources:
  - titre: Crème brûlée
    auteur: Chef Philippe, Meilleur du Chef
    url: https://www.meilleurduchef.com/fr/recette/creme-brulee.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Crème de la Crème
    auteur: Gabriella Gershenson, Saveur
    url: https://www.saveur.com/article/Kitchen/Creme-Brulee-Origins
    niveau: B
    consulte_le: 2026-12-25
---

La première recette imprimée sous ce nom est dans le livre de François Massialot, en 1691. L’Angleterre avait déjà sa « burnt cream » et la Catalogne sa crema catalana.

Le Meilleur du Chef cuit la crème à 100 °C sans bain-marie, avec moitié lait et moitié crème. Cette fiche garde la même cuisson douce, avec plus de crème et moins de sucre.
