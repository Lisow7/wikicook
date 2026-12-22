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
        note: préparer la sauce pendant ce temps
      - texte: Chauffer {huile-d-olive} à feu doux avec {ail} et {piment-rouge-seche}, jusqu’à ce que l’ail soit blond.
        duree_min: 3
        note: puis retirer l’ail et le piment
      - texte: Ajouter {anchois} en les écrasant à la fourchette, jusqu’à ce que les anchois fondent.
        duree_min: 1
      - texte: Ajouter {tomate} en les écrasant, puis cuire à feu moyen, jusqu’à ce que la sauce épaississe.
        duree_min: 10
      - texte: Ajouter {olive-noire}, {capres} et {persil-plat}, jusqu’à ce que la sauce soit bien chaude.
        duree_min: 2
        note: "ne pas saler : les anchois et les câpres suffisent"
  - titre: Les pâtes
    duree_min: 12
    etapes:
      - texte: Cuire {spaghetti} dans l’eau bouillante, jusqu’à ce que les pâtes soient al dente.
        duree_min: 10
        note: selon le temps du paquet
      - texte: Égoutter, puis mélanger à la sauce sur le feu, jusqu’à ce que les pâtes soient bien enrobées.
        duree_min: 1
        note: garder une louche d’eau de cuisson

conservation:
  - 3 jours au réfrigérateur pour la sauce seule.
  - 3 mois au congélateur pour la sauce seule.
  - Les pâtes mélangées, de préférence tout de suite.

si_ca_rate:
  - probleme: La sauce est trop salée.
    solution: Ajoutez des tomates pelées et une louche d’eau non salée, ou servez avec plus de pâtes.
  - probleme: Les pâtes sont sèches.
    solution: Détendez avec l’eau de cuisson gardée, en remuant sur le feu.

remplacer:
  - de: tomates pelées
    vers: coulis de tomate (passata)
    ratio: "800 g pour 600 g"
    effet: Sauce plus lisse, prête un peu plus vite.
  - de: anchois
    vers: rien
    effet: Version végétarienne, fréquente à Naples. Salez un peu la sauce.

variantes:
  - nom: Napolitaine
    texte: Sans anchois, parfois avec de l’origan à la place du persil.

conseils:
  - En Italie, ce sont des olives de Gaète. Celles de Nyons ou de Kalamata vont très bien.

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

La puttanesca vient de la région de Naples. Un livre napolitain du XIXe siècle donne déjà des vermicelles aux olives, câpres et anchois ; le nom n’apparaît par écrit qu’en 1961, et son origine reste discutée.

Les sources s’accordent sur les ingrédients, pas sur la tomate, pelée ou en coulis, ni sur l’ordre. Cette fiche ajoute olives et câpres en fin de cuisson, pour garder leur goût.
