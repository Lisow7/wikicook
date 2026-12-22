---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pates-puttanesca
langue: fr
titre: Pâtes alla puttanesca
nom_origine:
  texte: spaghetti alla puttanesca
  langue: it
region: mediterranee
origine: [Italie, Campanie]
type: plat
statut: brouillon
accroche: Une sauce de placard prête le temps de cuire les pâtes, avec tomate, olives, câpres, anchois et piment.
portions: 4
preparation_min: 10
cuisson_min: 20
niveau: facile
prix: 1
materiel: [grande casserole, sauteuse, passoire]
mots_cles: [pâtes, spaghetti, Naples, olives, câpres, anchois, rapide]

ingredients:
  - groupe: La sauce
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 4, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: piment-rouge-seche, nom: piment rouge séché, pluriel: piments rouges séchés, quantite: 1, unite: piece, regle: a_gouter }
      - { id: anchois, nom: filet d’anchois à l’huile, pluriel: filets d’anchois à l’huile, quantite: 6, unite: piece }
      - { id: tomate, nom: tomates pelées en boîte, quantite: 800, unite: g }
      - { id: olive-noire, nom: olives noires, detail: "dénoyautées, grossièrement hachées", quantite: 100, unite: g }
      - { id: capres, nom: câpres, detail: rincées, quantite: 2, unite: c_soupe }
      - { id: persil-plat, nom: persil plat, detail: ciselé, quantite: 2, unite: c_soupe }
  - groupe: Les pâtes
    liste:
      - { id: spaghetti, nom: spaghettis, quantite: 320, unite: g }
      - { id: sel, nom: gros sel, detail: pour l’eau des pâtes, quantite: 1, unite: c_soupe }

temps:
  - titre: La sauce
    duree_min: 20
    etapes:
      - texte: Porter à ébullition une grande casserole d’eau avec {sel}.
        duree_min: 10
        note: pendant ce temps, préparer la sauce
      - texte: Chauffer {huile-d-olive} dans la sauteuse à feu doux avec {ail} et {piment-rouge-seche}, jusqu’à ce que l’ail soit blond, puis les retirer.
        duree_min: 3
      - texte: Ajouter {anchois} et les écraser à la fourchette, jusqu’à ce qu’ils fondent dans l’huile.
        duree_min: 1
      - texte: Ajouter {tomate} en les écrasant, puis laisser cuire à feu moyen, jusqu’à ce que la sauce épaississe.
        duree_min: 10
      - texte: Ajouter {olive-noire}, {capres} et {persil-plat}, jusqu’à ce que la sauce soit bien chaude. Ne pas saler, les anchois et les câpres suffisent.
        duree_min: 2
  - titre: Les pâtes
    duree_min: 12
    etapes:
      - texte: Cuire {spaghetti} dans l’eau bouillante, jusqu’à ce qu’ils soient al dente, encore fermes sous la dent.
        duree_min: 10
        note: selon le temps indiqué sur le paquet
      - texte: Égoutter en gardant une louche d’eau de cuisson, puis mélanger les pâtes à la sauce sur le feu, jusqu’à ce qu’elles soient bien enrobées.
        duree_min: 1

conservation:
  - La sauce seule se garde 3 jours au réfrigérateur et 3 mois au congélateur.
  - Les pâtes mélangées se mangent de préférence tout de suite.

si_ca_rate:
  - probleme: La sauce est trop salée.
    solution: Ajoutez quelques cuillères de tomates pelées et une louche d’eau de cuisson non salée, ou servez avec plus de pâtes.
  - probleme: Les pâtes sont sèches.
    solution: Détendez avec un peu d’eau de cuisson gardée, en remuant sur le feu.

remplacer:
  - de: tomates pelées
    vers: coulis de tomate (passata)
    ratio: "800 g pour 600 g"
    effet: Sauce plus lisse, prête un peu plus vite.
  - de: anchois
    vers: rien
    effet: Version végétarienne, comme on la fait souvent à Naples. Salez un peu la sauce.

variantes:
  - nom: Napolitaine
    texte: Sans anchois, parfois avec de l’origan à la place du persil.

conseils:
  - Les olives de Gaète sont celles des recettes italiennes. Des olives noires de Nyons ou de Kalamata font très bien l’affaire.

sources:
  - titre: Spaghetti alla puttanesca
    auteur: Dissapore
    url: https://www.dissapore.com/ricette/spaghetti-alla-puttanesca/
    niveau: B
    consulte_le: 2026-12-17
  - titre: Spaghetti alla puttanesca, origine e ricetta
    auteur: Il Folletto Panettiere, blog Giallo Zafferano
    url: https://blog.giallozafferano.it/follettopanettiere/spaghetti-alla-puttanesca-origine-e-ricetta/
    niveau: C
    consulte_le: 2026-12-17
---

La puttanesca est une sauce de la région de Naples. Une recette proche, des vermicelles à l’huile avec olives, câpres et anchois, figure dans un livre de cuisine napolitain du XIXe siècle ; le nom « puttanesca » n’apparaît par écrit qu’en 1961, dans un roman de Raffaele La Capria. L’origine de ce nom, qui évoque les maisons closes, reste discutée.

Les sources s’accordent sur les ingrédients : ail, piment, anchois, tomates, olives noires, câpres, persil. Elles divergent sur la tomate, pelée ou en coulis, et sur l’ordre des ajouts ; cette fiche retient les tomates pelées et des olives et câpres ajoutées en fin de cuisson, pour qu’elles gardent leur goût.
