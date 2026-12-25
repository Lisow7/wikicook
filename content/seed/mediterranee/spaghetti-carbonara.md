---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: spaghetti-carbonara
langue: fr
titre: Spaghetti alla carbonara
region: mediterranee
origine: [Italie, Rome]
type: plat
statut: brouillon
accroche: "Des jaunes d’œufs, du pecorino, du guanciale croustillant et du poivre : une sauce crémeuse, sans crème."
portions: 4
preparation_min: 10
cuisson_min: 15
niveau: facile
prix: 2
materiel: [grande casserole, grande poêle, grand saladier, fouet]
mots_cles: [carbonara, pâtes, spaghetti, Rome, rapide]

ingredients:
  - groupe: Les pâtes
    liste:
      - { id: spaghetti, nom: spaghettis, quantite: 320, unite: g }
      - { id: sel, nom: gros sel, detail: pour l’eau des pâtes, quantite: 1, unite: c_soupe, regle: a_gouter }
  - groupe: La sauce
    liste:
      - { id: guanciale, nom: guanciale, detail: en petits bâtonnets, quantite: 150, unite: g }
      - { id: jaune, lexique: oeuf, nom: jaune d’œuf, pluriel: jaunes d’œufs, quantite: 4, unite: piece }
      - { id: pecorino, nom: pecorino romano râpé, quantite: 60, unite: g }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }

temps:
  - titre: La préparation
    duree_min: 15
    etapes:
      - texte: Porter à ébullition une grande casserole d’eau avec {sel}.
        duree_min: 10
      - texte: Faire fondre {guanciale} à feu moyen dans une poêle froide, sans huile, jusqu’à ce que les bords soient croustillants.
        duree_min: 8
        note: puis laisser tiédir hors du feu
      - texte: Fouetter {jaune} avec {pecorino} et {poivre-noir} dans le saladier, jusqu’à obtenir une crème épaisse.
        duree_min: 2
  - titre: Les pâtes
    duree_min: 12
    etapes:
      - texte: Cuire {spaghetti} dans l’eau bouillante, jusqu’à ce que les pâtes soient al dente.
        duree_min: 10
        note: garder une louche d’eau de cuisson
      - texte: Mélanger les pâtes égouttées au guanciale et à sa graisse, dans la poêle, hors du feu.
        duree_min: 1
      - texte: Verser dans le saladier et remuer vivement avec un peu d’eau de cuisson, jusqu’à ce que la sauce soit crémeuse.
        duree_min: 1
        note: servir aussitôt

conservation:
  - "Ne se garde pas : la sauce cuit et devient granuleuse."

si_ca_rate:
  - probleme: La sauce a fait des œufs brouillés.
    solution: "Il faisait trop chaud : mélangez toujours hors du feu, dans un saladier."
  - probleme: La sauce est épaisse et colle.
    solution: Ajoutez de l’eau de cuisson, une cuillère à la fois.

remplacer:
  - de: guanciale
    vers: pancetta, ou lardons non fumés
    ratio: "1:1"
    effet: Un peu moins parfumé. Les lardons fumés changent le goût.
  - de: pecorino romano
    vers: moitié pecorino, moitié parmesan
    ratio: "1:1"
    effet: Moins salé et plus doux.

variantes:
  - nom: À la française
    texte: Avec de la crème et des lardons fumés. Très répandue en France, mais inconnue à Rome.
  - nom: Rigatoni
    texte: À Rome, on la sert souvent avec ces pâtes courtes, qui retiennent bien la sauce.

conseils:
  - Les jaunes d’œufs cuisent à peine. Pour une femme enceinte, un jeune enfant ou une personne fragile, préférez une autre sauce.

sources:
  - titre: Spaghetti alla carbonara
    auteur: Dissapore
    url: https://www.dissapore.com/ricette/spaghetti-alla-carbonara/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Spaghetti alla carbonara, la ricetta originale passo passo
    auteur: Marianna Pascarella, Ricette dal Mondo
    url: https://www.ricettedalmondo.it/spaghetti-alla-carbonara.html
    niveau: C
    consulte_le: 2026-12-25
---

Classique de la cuisine romaine, la carbonara a une origine discutée. Une théorie la relie au bacon des soldats américains de la Seconde Guerre mondiale, une autre à la cuisine napolitaine du XIXe siècle.

Les sources s’accordent sur le guanciale, le pecorino, le poivre et l’absence de crème. L’une prend des jaunes seuls, l’autre ajoute deux œufs entiers ; cette fiche garde les jaunes, pour une sauce plus crémeuse.
