---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: blanquette-de-veau
langue: fr
titre: Blanquette de veau
region: europe
origine: [France]
type: plat
statut: brouillon
accroche: Du veau fondant et des champignons dans une sauce blanche à la crème, à verser sur du riz.
portions: 6
preparation_min: 30
cuisson_min: 120
niveau: moyen
prix: 3
materiel: [cocotte avec couvercle, casserole, fouet, écumoire]
mots_cles: [blanquette, veau, sauce blanche, plat mijoté, dimanche]

ingredients:
  - groupe: La viande et le bouillon
    liste:
      - { id: veau, nom: épaule de veau, detail: en morceaux de 5 cm, quantite: 1.2, unite: kg }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en rondelles épaisses, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: poireau, nom: poireau, pluriel: poireaux, detail: "le blanc, en tronçons", quantite: 1, unite: piece }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: piqué de 2 clous de girofle, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: clou-de-girofle, nom: clou de girofle, pluriel: clous de girofle, quantite: 2, unite: piece }
      - { id: bouquet-garni, nom: bouquet garni, pluriel: bouquets garnis, quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce et les champignons
    liste:
      - { id: champignon-de-paris, nom: champignons de Paris, detail: en quartiers, quantite: 300, unite: g }
      - { id: beurre, nom: beurre, quantite: 60, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 60, unite: g }
      - { id: creme, nom: crème liquide entière, quantite: 20, unite: cl }
      - { id: jaune, lexique: oeuf, nom: jaune d’œuf, pluriel: jaunes d’œufs, quantite: 2, unite: piece }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 0.5, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La viande et le bouillon
    duree_min: 115
    etapes:
      - texte: Couvrir {veau} d’eau froide et porter à ébullition, jusqu’à ce que l’écume monte.
        duree_min: 10
        note: puis égoutter et rincer
      - texte: Remettre le veau dans la cocotte propre avec {carotte}, {poireau}, {oignon}, {clou-de-girofle}, {bouquet-garni} et {sel}, puis couvrir d’eau froide.
        duree_min: 5
      - texte: Mijoter à petits frémissements, jusqu’à ce que la viande se coupe à la cuillère.
        duree_min: 90
      - texte: Ajouter {champignon-de-paris} pour les dernières minutes, jusqu’à ce que les champignons soient tendres.
        duree_min: 5
      - texte: Sortir la viande et les légumes à l’écumoire, puis mesurer 12 cl de bouillon par personne.
        duree_min: 5
        note: garder le reste pour une soupe
  - titre: La sauce
    duree_min: 20
    etapes:
      - texte: Faire fondre {beurre} dans la casserole, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange mousse, sans colorer.
        duree_min: 3
      - texte: Verser le bouillon mesuré peu à peu en fouettant, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 8
      - texte: Fouetter {jaune} et {creme}, puis verser dans la sauce hors du feu, jusqu’à ce qu’elle soit lisse.
        duree_min: 3
      - texte: Ajouter le jus de {citron}, la viande et les légumes, puis réchauffer sans bouillir, jusqu’à ce que tout soit chaud.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, dans une boîte fermée.
  - 2 mois au congélateur, sans l’œuf ni la crème, à ajouter au moment de servir.
  - Pour réchauffer, 15 min à feu doux, sans bouillir.

si_ca_rate:
  - probleme: La sauce fait des grains.
    solution: "Elle a bouilli après l’ajout des jaunes : mixez-la, puis gardez-la à feu très doux."
  - probleme: La viande est sèche.
    solution: Le bouillon bouillait trop fort. Prolongez à petits frémissements, elle finit par s’attendrir.

remplacer:
  - de: épaule de veau
    vers: dinde
    ratio: "1:1"
    effet: Moins chère, prête en 45 min.
  - de: crème et jaunes d’œufs
    vers: 25 cl de crème seule
    effet: Sauce plus légère, sans œuf et sans risque de grumeaux.

variantes:
  - nom: Aux petits oignons
    texte: Ajoutez 200 g d’oignons grelots, cuits 15 min dans le bouillon.

conseils:
  - Servez avec du riz blanc, qui boit la sauce.
  - "Préparez la viande la veille : elle est encore meilleure, et le gras se retire facilement à froid."

sources:
  - titre: La blanquette de veau à l’ancienne de Pierre Négrevergne
    auteur: Guide Michelin
    url: https://guide.michelin.com/fr/fr/article/dining-in/recette-la-blanquette-de-veau-a-l-ancienne-de-pierre-negrevergne
    niveau: A
    consulte_le: 2026-12-25
  - titre: Blanquette de veau
    auteur: Chef Philippe, Meilleur du Chef
    url: https://www.meilleurduchef.com/fr/recette/blanquette-veau.html
    niveau: B
    consulte_le: 2026-12-25
---

Le nom vient de la couleur : viande et sauce restent blanches, car rien n’est doré. Le plat apparaîtrait au XVIIIe siècle, d’abord sur les tables bourgeoises, avant de devenir un plat familial.

Les sources s’accordent sur le veau blanchi, puis mijoté 1 h 30, et la liaison à la crème et au jaune d’œuf. Elles diffèrent sur les champignons, cuits à part ou dans le bouillon : cette fiche les met dans le bouillon, pour une casserole de moins.
