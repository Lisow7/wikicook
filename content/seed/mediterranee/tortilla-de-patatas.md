---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tortilla-de-patatas
langue: fr
titre: Tortilla de patatas
nom_origine:
  texte: tortilla de patatas
  langue: es
region: mediterranee
origine: [Espagne]
type: plat
statut: brouillon
accroche: L’omelette épaisse espagnole, pommes de terre confites à l’huile d’olive et cœur encore moelleux.
portions: 4
preparation_min: 15
cuisson_min: 30
niveau: moyen
prix: 1
materiel: [poêle antiadhésive de 24 cm, grande assiette plate, saladier, écumoire]
mots_cles: [tortilla, omelette, Espagne, tapas, pommes de terre]

ingredients:
  - groupe: La tortilla
    liste:
      - { id: pomme-de-terre, nom: pommes de terre, detail: "à chair ferme, environ 3 moyennes", quantite: 500, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincé, quantite: 1, unite: piece, regle: entier_ou_moitie, facultatif: true }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, detail: une partie sera récupérée, quantite: 25, unite: cl }
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, detail: gros, quantite: 6, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }

temps:
  - titre: Les pommes de terre
    duree_min: 30
    etapes:
      - texte: Éplucher {pomme-de-terre}, puis les couper en fines lamelles et les saler avec une partie de {sel}.
        duree_min: 8
      - texte: Chauffer {huile-d-olive} dans la poêle à feu moyen, puis y plonger les pommes de terre et {oignon}, jusqu’à ce qu’elles soient couvertes d’huile.
        duree_min: 2
      - texte: Cuire à feu doux, à couvert, en remuant de temps en temps, jusqu’à ce que les pommes de terre soient tendres et à peine dorées, pas croustillantes.
        duree_min: 18
      - texte: Égoutter à l’écumoire en gardant l’huile, puis laisser tiédir, jusqu’à ce que les pommes de terre ne fument plus.
        duree_min: 3
  - titre: La tortilla
    duree_min: 12
    etapes:
      - texte: Battre {oeuf} avec le reste du sel, jusqu’à ce que blancs et jaunes soient juste mélangés, sans mousser.
        duree_min: 1
      - texte: Mêler les pommes de terre aux œufs et laisser reposer, jusqu’à ce qu’elles soient bien imprégnées.
        duree_min: 2
      - texte: Chauffer 1 cuillère à soupe de l’huile gardée dans la poêle, puis y verser le mélange à feu moyen, jusqu’à ce que les bords soient pris et le centre encore tremblant.
        duree_min: 4
      - texte: Poser l’assiette sur la poêle et retourner d’un geste franc, puis faire glisser la tortilla dans la poêle, jusqu’à ce que l’autre face soit dorée.
        duree_min: 2
        note: au-dessus de l’évier, avec un torchon sur la main
      - texte: Glisser sur l’assiette de service et laisser reposer quelques minutes, jusqu’à ce que le cœur se tienne.
        duree_min: 3

conservation:
  - 2 jours au réfrigérateur, filmée. Elle se mange chaude, tiède ou froide, en tapas.
  - L’huile de cuisson, filtrée, se réutilise pour une autre tortilla.

si_ca_rate:
  - probleme: La tortilla se casse en la retournant.
    solution: "Rassemblez-la dans la poêle avec une spatule et pressez les bords : personne ne verra rien une fois retournée sur l’assiette."
  - probleme: Elle colle à la poêle.
    solution: La poêle n’était pas assez chaude ou pas assez huilée. Décollez les bords avec une spatule souple avant de la retourner.
  - probleme: Elle est sèche.
    solution: Trop cuite. La prochaine fois, retournez-la quand le centre tremble encore, et battez moins les œufs.

remplacer:
  - de: huile d’olive
    vers: huile de tournesol
    ratio: "1:1"
    effet: Goût plus neutre, tortilla moins parfumée.

variantes:
  - nom: Con o sin cebolla
    texte: Avec ou sans oignon, c’est le grand débat espagnol. Sans, le goût de la pomme de terre domine ; avec, la tortilla est plus douce.
  - nom: Bien cuite
    texte: Certains la préfèrent prise à cœur. Cuisez-la 2 min de plus de chaque côté.

conseils:
  - Les œufs restent moelleux à cœur. Pour une femme enceinte, un jeune enfant ou une personne fragile, cuisez la tortilla jusqu’à ce que le centre soit entièrement pris.
  - Retourner une poêle pleine d’huile chaude est le seul geste délicat. Faites-le au-dessus de l’évier, en tenant l’assiette avec un torchon.

sources:
  - titre: "Tortilla de patatas : la receta que siempre sale bien"
    auteur: Susana Baticón, magazine Hola
    url: https://www.hola.com/cocina/recetas/20230306227650/tortilla-de-patata/
    niveau: B
    consulte_le: 2026-12-17
  - titre: El truco para que tu tortilla de patata quede lo más jugosa posible
    auteur: Inés Vázquez Noya, Directo al Paladar
    url: https://www.directoalpaladar.com/cultura-gastronomica/truco-tu-tortilla-patata-quede-jugosa-posible
    niveau: B
    consulte_le: 2026-12-17
---

La tortilla de patatas, ou tortilla española, est l’un des plats les plus partagés d’Espagne : en repas, en tapas dans les bars, ou froide en pique-nique.

Les sources s’accordent sur l’essentiel : des pommes de terre cuites doucement dans beaucoup d’huile d’olive, des œufs à peine battus, un repos des pommes de terre dans l’œuf, puis un retournement à l’assiette. Elles laissent l’oignon au choix ; cette fiche le propose en facultatif.
