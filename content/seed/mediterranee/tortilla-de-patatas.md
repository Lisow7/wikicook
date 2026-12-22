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
      - texte: Éplucher {pomme-de-terre}, couper en fines lamelles, puis saler avec une partie de {sel}.
        duree_min: 8
      - texte: Chauffer {huile-d-olive} dans la poêle à feu moyen, puis y plonger les pommes de terre et {oignon}, jusqu’à ce que l’huile les couvre.
        duree_min: 2
      - texte: Cuire à couvert et à feu doux, en remuant parfois, jusqu’à ce que les pommes de terre soient tendres, à peine dorées.
        duree_min: 18
      - texte: Égoutter à l’écumoire et laisser tiédir, jusqu’à ce que les pommes de terre ne fument plus.
        duree_min: 3
        note: garder l’huile
  - titre: La tortilla
    duree_min: 12
    etapes:
      - texte: Battre à peine {oeuf} avec le reste du sel, jusqu’à ce que blancs et jaunes soient juste mélangés.
        duree_min: 1
      - texte: Mêler les pommes de terre aux œufs et laisser reposer, jusqu’à ce qu’elles soient bien imprégnées.
        duree_min: 2
      - texte: Chauffer 1 cuillère à soupe de l’huile gardée, puis y verser le mélange à feu moyen, jusqu’à ce que les bords soient pris et le centre encore tremblant.
        duree_min: 4
      - texte: Retourner la tortilla à l’aide de l’assiette, puis la glisser dans la poêle, jusqu’à ce que l’autre face soit dorée.
        duree_min: 2
        note: au-dessus de l’évier, avec un torchon sur la main
      - texte: Glisser sur un plat et laisser reposer, jusqu’à ce que le cœur se tienne.
        duree_min: 3

conservation:
  - 2 jours au réfrigérateur, filmée. Se mange chaude, tiède ou froide.
  - L’huile filtrée se réutilise pour une autre tortilla.

si_ca_rate:
  - probleme: La tortilla se casse en la retournant.
    solution: "Rassemblez-la dans la poêle et pressez les bords : une fois sur l’assiette, personne ne verra rien."
  - probleme: Elle colle à la poêle.
    solution: Décollez les bords avec une spatule souple. La prochaine fois, chauffez et huilez davantage.
  - probleme: Elle est sèche.
    solution: La prochaine fois, retournez-la quand le centre tremble encore, et battez moins les œufs.

remplacer:
  - de: huile d’olive
    vers: huile de tournesol
    ratio: "1:1"
    effet: Goût plus neutre, moins parfumé.

variantes:
  - nom: Con o sin cebolla
    texte: "Avec ou sans oignon, c’est le grand débat espagnol : sans, la pomme de terre domine ; avec, c’est plus doux."
  - nom: Bien cuite
    texte: "Prise à cœur : 2 min de plus de chaque côté."

conseils:
  - Les œufs restent moelleux à cœur. Pour une femme enceinte, un jeune enfant ou une personne fragile, cuisez la tortilla jusqu’à ce que le centre soit entièrement pris.
  - "La poêle contient de l’huile chaude : retournez-la au-dessus de l’évier, en tenant l’assiette avec un torchon."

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

La tortilla de patatas, ou tortilla española, est l’un des plats les plus partagés d’Espagne : en repas, en tapas, ou froide en pique-nique.

Les sources s’accordent sur la méthode : pommes de terre cuites doucement dans l’huile d’olive, œufs à peine battus, repos, puis retournement. Elles laissent l’oignon au choix ; ici, il est facultatif.
