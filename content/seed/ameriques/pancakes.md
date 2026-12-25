---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pancakes
langue: fr
titre: Pancakes
region: ameriques
origine: [États-Unis]
type: dessert
statut: brouillon
accroche: Des petites crêpes épaisses et moelleuses, au lait fermenté, à empiler avec du sirop d’érable.
portions: 4
preparation_min: 10
cuisson_min: 20
niveau: facile
prix: 1
materiel: [deux saladiers, fouet, poêle, louche]
mots_cles: [pancakes, petit déjeuner, brunch, goûter, États-Unis]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 250, unite: g }
      - { id: sucre, nom: sucre, quantite: 40, unite: g }
      - { id: levure-chimique, nom: levure chimique, quantite: 1.5, unite: c_cafe, regle: exact }
      - { id: bicarbonate, nom: bicarbonate de soude alimentaire, quantite: 0.5, unite: c_cafe, regle: exact }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: lait-fermente, nom: lait fermenté (lait ribot), quantite: 40, unite: cl }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: beurre, nom: beurre fondu, quantite: 60, unite: g }
  - groupe: La cuisson
    liste:
      - { id: beurre-poele, lexique: beurre, nom: beurre, detail: pour la poêle, quantite: 15, unite: g }

temps:
  - titre: La pâte
    duree_min: 15
    etapes:
      - texte: Mélanger {farine-de-ble}, {sucre}, {levure-chimique}, {bicarbonate} et {sel}.
        duree_min: 1
      - texte: Fouetter {lait-fermente}, {oeuf} et {beurre} dans l’autre saladier, jusqu’à ce que le mélange soit homogène.
        duree_min: 2
      - texte: Verser les liquides sur la farine et mélanger à peine, jusqu’à ce que la farine soit mouillée.
        duree_min: 1
        note: laisser les grumeaux
      - texte: Laisser reposer, jusqu’à ce que des bulles apparaissent à la surface.
        duree_min: 10
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Chauffer la poêle à feu moyen et la graisser avec {beurre-poele}, jusqu’à ce que le beurre mousse.
        duree_min: 1
        note: un peu à chaque fois
      - texte: Verser de petites louches de pâte, jusqu’à ce que les bulles éclatent et que les bords soient secs.
        duree_min: 2
      - texte: Retourner une seule fois, jusqu’à ce que l’autre face soit dorée.
        duree_min: 1
      - texte: Cuire le reste de la pâte en gardant les pancakes au chaud.
        duree_min: 15
        note: four à 90 °C

conservation:
  - 2 jours au réfrigérateur, sous film.
  - 2 mois au congélateur, séparés par du papier cuisson.
  - Pour réchauffer, quelques secondes au grille-pain.

si_ca_rate:
  - probleme: Les pancakes sont plats.
    solution: La pâte a trop été mélangée, ou la levure est trop vieille.
  - probleme: Ils sont bruns dehors et crus dedans.
    solution: "Baissez le feu : la poêle est trop chaude."

remplacer:
  - de: lait fermenté
    vers: lait et jus de citron, reposés 10 min
    ratio: "40 cl pour 38 cl et 2 c. à soupe"
    effet: "Presque identique : l’acidité fait lever la pâte."
  - de: beurre
    vers: huile neutre
    ratio: "60 g pour 5 cl"
    effet: Tout aussi moelleux, moins de goût.

variantes:
  - nom: Aux myrtilles
    texte: Posez quelques myrtilles sur la pâte dès qu’elle est dans la poêle.
  - nom: À la banane
    texte: Une banane bien mûre écrasée dans la pâte, et moitié moins de sucre.

conseils:
  - "Des grumeaux dans la pâte sont bon signe : trop mélangée, elle devient élastique."

sources:
  - titre: My Best Fluffy Buttermilk Pancakes
    auteur: Sally McKenney, Sally’s Baking
    url: https://sallysbakingaddiction.com/buttermilk-pancakes/
    niveau: B
    consulte_le: 2026-12-25
  - titre: The Fluffiest Pancakes
    auteur: Andy Liang, Food Network Kitchen
    url: https://www.foodnetwork.com/recipes/food-network-kitchen/fluffiest-pancakes-20890642
    niveau: B
    consulte_le: 2026-12-25
---

Le pancake américain se distingue de la crêpe par son épaisseur : levure chimique et bicarbonate réagissent avec l’acidité du lait fermenté et le font gonfler.

Les sources s’accordent sur le lait fermenté, les deux poudres à lever et une pâte à peine mélangée. Cette fiche met un peu moins de sucre, car on ajoute du sirop.
