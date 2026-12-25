---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: fondue-moitie-moitie
langue: fr
titre: Fondue moitié-moitié
region: europe
origine: [Fribourg, Suisse]
type: plat
statut: brouillon
accroche: "Gruyère et vacherin fribourgeois fondus au vin blanc : lisse, crémeuse, à partager."
portions: 4
preparation_min: 15
cuisson_min: 15
niveau: facile
prix: 3
materiel: [caquelon ou cocotte en fonte, réchaud, fourchettes longues, râpe]
mots_cles: [fondue, fondue suisse, fromage, gruyère, Suisse, hiver, rapide]

ingredients:
  - groupe: La fondue
    liste:
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: gruyere, nom: gruyère râpé, quantite: 400, unite: g }
      - { id: vacherin-fribourgeois, nom: vacherin fribourgeois, detail: en dés, quantite: 400, unite: g }
      - { id: fecule-de-mais, nom: fécule de maïs, quantite: 15, unite: g }
      - { id: vin-blanc, nom: vin blanc sec, quantite: 30, unite: cl }
      - { id: kirsch, nom: kirsch, quantite: 1, unite: c_soupe, facultatif: true }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
  - groupe: Pour tremper
    liste:
      - { id: pain, nom: pain de campagne de la veille, detail: en gros dés, quantite: 800, unite: g }

temps:
  - titre: La fondue
    duree_min: 25
    etapes:
      - texte: Couper {pain} en gardant un peu de croûte sur chaque dé.
        duree_min: 10
      - texte: Frotter le caquelon avec {ail}.
        duree_min: 2
      - texte: Mélanger {gruyere}, {vacherin-fribourgeois} et {fecule-de-mais}, jusqu’à ce que le fromage soit enrobé.
        duree_min: 2
      - texte: Chauffer {vin-blanc} dans le caquelon, jusqu’à ce que le vin frémisse.
        duree_min: 3
      - texte: Ajouter le fromage par poignées en remuant en huit, jusqu’à ce que la fondue soit lisse.
        duree_min: 8
        note: à feu moyen, sans gros bouillons
      - texte: Ajouter {kirsch} et {poivre-noir}, puis poser sur le réchaud à feu doux.
        duree_min: 1

conservation:
  - "2 jours au réfrigérateur : utilisez le reste dans un gratin ou une omelette."
  - Pour réchauffer, 5 min à feu très doux avec un filet de vin.

si_ca_rate:
  - probleme: La fondue se sépare en gras et en boule.
    solution: Ajoutez 1 c. à café de fécule délayée dans un peu de vin froid et un filet de citron, puis fouettez à feu doux.
  - probleme: Elle est trop épaisse.
    solution: Détendez-la avec du vin chaud, une cuillère à la fois.

remplacer:
  - de: vacherin fribourgeois
    vers: fontina ou raclette
    ratio: "1:1"
    effet: Moins typé, tout aussi crémeux. Contient du lait.
  - de: vin blanc
    vers: jus de pomme brut et 1 c. à soupe de citron
    ratio: "1:1"
    effet: Sans alcool, un peu plus sucré. Retirez aussi le kirsch.
  - de: pain
    vers: pommes de terre à l’eau et légumes croquants
    ratio: "1:1"
    effet: Sans pain de blé, plus frais.

variantes:
  - nom: Savoyarde
    texte: Moitié beaufort, un quart comté, un quart emmental.
  - nom: Pur vacherin
    texte: 800 g de vacherin fondus à l’eau, à feu très doux, sans jamais bouillir.

conseils:
  - "Le vin ne s’évapore pas complètement : ce plat contient un peu d’alcool."
  - "La croûte dorée au fond du caquelon s’appelle la « religieuse » : on la décolle et on se la partage."

sources:
  - titre: Fondue moitié-moitié
    auteur: Terroir Fribourg
    url: https://fribourg.ch/fr/terroir-fribourg/recettes/fondue-moitie-moitie/
    niveau: A
    consulte_le: 2026-12-25
  - titre: Fondue Half & Half
    auteur: Interprofession du Gruyère
    url: https://gruyere.com/en/recipes/list-of-recipes/recipe-detail/fondue-half-half-gruyere-aop-and-vacherin-fribourgeois-aop
    niveau: A
    consulte_le: 2026-12-25
---

La moitié-moitié vient du canton de Fribourg, pays des deux fromages. Leurs interprofessions ont créé un label « Fondue Moitié-Moitié » pour la recette d’origine.

Les deux sources donnent les mêmes 400 g de chaque fromage pour quatre, avec 30 à 35 cl de vin et 15 g de fécule. Seule Fribourg ajoute du kirsch.
