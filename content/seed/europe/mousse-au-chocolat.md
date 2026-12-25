---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: mousse-au-chocolat
langue: fr
titre: Mousse au chocolat
region: europe
origine: [France]
type: dessert
statut: brouillon
accroche: "Du chocolat noir, des œufs et un peu de sucre : une mousse ferme et aérienne, sans crème."
portions: 6
preparation_min: 20
cuisson_min: 5
niveau: facile
prix: 1
materiel: [deux saladiers, batteur électrique, casserole, spatule souple]
mots_cles: [mousse, chocolat, dessert]

ingredients:
  - groupe: La mousse
    liste:
      - { id: chocolat-noir, nom: chocolat noir, detail: "60 à 70 % de cacao, en morceaux", quantite: 200, unite: g }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, detail: blancs et jaunes séparés, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: sucre, nom: sucre, quantite: 30, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }

temps:
  - titre: La mousse
    duree_min: 20
    etapes:
      - texte: Faire fondre {chocolat-noir} et {beurre} au bain-marie, jusqu’à ce que le mélange soit lisse.
        duree_min: 5
        note: puis laisser tiédir
      - texte: Séparer {oeuf}, puis monter les blancs avec {sel}, jusqu’à ce que des pointes se forment.
        duree_min: 5
      - texte: Ajouter {sucre} aux blancs en fouettant, jusqu’à ce que les blancs brillent.
        duree_min: 1
      - texte: Mélanger les jaunes au chocolat tiède.
        duree_min: 1
      - texte: Incorporer les blancs en trois fois, en soulevant la masse, jusqu’à ce qu’on ne voie plus de blanc.
        duree_min: 4
  - titre: Le repos
    duree_min: 180
    etapes:
      - texte: Répartir en ramequins et laisser prendre au réfrigérateur, jusqu’à ce que la mousse soit ferme.
        duree_min: 180

conservation:
  - 24 h au réfrigérateur, couverte, car les œufs sont crus.

si_ca_rate:
  - probleme: Le chocolat a fait des grains.
    solution: Il a trop chauffé ou reçu de l’eau. Ajoutez une cuillère d’eau chaude et fouettez vivement.
  - probleme: La mousse est liquide.
    solution: "Les blancs sont retombés : montez-les plus fermes et mélangez moins."

remplacer:
  - de: beurre
    vers: crème épaisse
    ratio: "40 g pour 40 g"
    effet: Mousse un peu plus souple.
  - de: blancs d’œufs
    vers: jus de pois chiches en boîte (aquafaba)
    ratio: "4 blancs pour 12 cl"
    effet: Sans œuf si vous retirez aussi les jaunes. Plus fragile, à manger le jour même.

variantes:
  - nom: Au café
    texte: 1 c. à soupe d’expresso dans le chocolat fondu.
  - nom: Chocolat au lait
    texte: "Supprimez le sucre et le beurre : il est déjà sucré et gras."

conseils:
  - "Les œufs restent crus : ce dessert est déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles. Prenez des œufs extra-frais."
  - Sortez la mousse 15 min avant de servir, elle aura plus de goût.

sources:
  - titre: Mousse au chocolat
    auteur: Danone France
    url: https://www.danone.com/fr/fr/recettes/recette/mousse-au-chocolat.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Recette incroyable de mousse au chocolat
    auteur: Célia Papaïx, Demotivateur
    url: https://www.demotivateur.fr/food/recette-de-mousse-au-chocolat-38334
    niveau: C
    consulte_le: 2026-12-25
  - titre: La recette ultra simple et saine de mousse au chocolat
    auteur: Raphaël Haumont, Allo Docteurs
    url: https://www.allodocteurs.fr/la-recette-ultra-simple-et-saine-de-mousse-au-chocolat-par-raphael-haumont-38966.html
    niveau: B
    consulte_le: 2026-12-25
---

Le chocolat arrive en Europe au XVIe siècle, avec les Espagnols. La mousse, elle, est devenue le dessert maison par excellence : trois ingrédients et un fouet suffisent.

Les sources vont de deux ingrédients, chocolat et blancs d’œufs, à une version avec beurre, jaunes et sucre. Cette fiche retient la seconde, plus onctueuse, avec peu de sucre.
