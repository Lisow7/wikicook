---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: boulettes-suedoises
langue: fr
titre: Boulettes suédoises
nom_origine:
  texte: Köttbullar
  langue: sv
region: europe
origine: [Suède]
type: plat
statut: brouillon
accroche: Des petites boulettes moelleuses dans une sauce brune à la crème, avec de la confiture d’airelles.
portions: 4
preparation_min: 30
cuisson_min: 25
niveau: facile
prix: 2
materiel: [saladier, grande poêle, fouet]
mots_cles: [boulettes suédoises, köttbullar, boulettes, Suède, airelles, sauce crème]

ingredients:
  - groupe: Les boulettes
    liste:
      - { id: chapelure, nom: chapelure, quantite: 40, unite: g }
      - { id: creme-boulettes, lexique: creme, nom: crème liquide entière, quantite: 10, unite: cl }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: râpé, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 300, unite: g }
      - { id: porc-hache, nom: porc haché, quantite: 200, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: muscade, nom: noix de muscade râpée, quantite: 2, unite: pincee }
      - { id: beurre, nom: beurre, quantite: 30, unite: g }
  - groupe: La sauce
    liste:
      - { id: beurre-sauce, lexique: beurre, nom: beurre, quantite: 20, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 2, unite: c_soupe }
      - { id: bouillon, nom: bouillon de bœuf, quantite: 30, unite: cl }
      - { id: creme, nom: crème liquide entière, quantite: 15, unite: cl }
      - { id: sauce-soja, nom: sauce soja, quantite: 2, unite: c_cafe }
  - groupe: Le service
    liste:
      - { id: airelle, nom: confiture d’airelles, quantite: 4, unite: c_soupe }

temps:
  - titre: Les boulettes
    duree_min: 30
    etapes:
      - texte: Mélanger {chapelure} et {creme-boulettes}, jusqu’à ce que la chapelure gonfle.
        duree_min: 5
      - texte: Ajouter {oignon}, {boeuf-hache}, {porc-hache}, {oeuf}, {sel}, {poivre-noir} et {muscade}, puis mélanger à la main, jusqu’à ce que la farce se tienne.
        duree_min: 5
      - texte: Rouler des boulettes de la taille d’une noix, avec les mains mouillées.
        duree_min: 20
  - titre: La cuisson
    duree_min: 25
    etapes:
      - texte: Dorer les boulettes dans {beurre} à feu moyen, en deux fois, jusqu’à ce que le centre ne soit plus rose.
        duree_min: 12
        note: "puis réserver · avec une sonde : 71 °C au centre"
      - texte: Faire fondre {beurre-sauce} dans la même poêle, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange blondisse.
        duree_min: 2
      - texte: Verser {bouillon} en fouettant, puis {creme} et {sauce-soja}, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 5
      - texte: Remettre les boulettes dans la sauce, jusqu’à ce qu’elles soient bien chaudes.
        duree_min: 3
      - texte: Servir avec {airelle}.
        duree_min: 1

conservation:
  - 3 jours au réfrigérateur, dans la sauce.
  - 3 mois au congélateur, sans la sauce.
  - Pour réchauffer, 10 min à feu doux avec un peu de bouillon.

si_ca_rate:
  - probleme: Les boulettes sont dures.
    solution: La farce a été trop travaillée, ou la chapelure n’a pas eu le temps de gonfler.
  - probleme: Elles se cassent.
    solution: Laissez-les 20 min au frais avant de les cuire, et tournez-les en secouant la poêle.

remplacer:
  - de: porc haché
    vers: bœuf haché
    ratio: "1:1"
    effet: Sans porc, un peu plus ferme.
  - de: confiture d’airelles
    vers: gelée de groseilles ou sauce aux canneberges
    ratio: "1:1"
    effet: Même contraste sucré et acide.
  - de: crème
    vers: crème de soja
    ratio: "1:1"
    effet: "Moins de lait : le beurre en contient encore. Contient du soja."

variantes:
  - nom: Au four
    texte: "15 min à 200 °C sur une plaque, puis dans la sauce : plus rapide pour une grande tablée."

conseils:
  - Servez avec une purée et des rondelles de concombre au vinaigre.

sources:
  - titre: Traditional Swedish meatballs recipe
    auteur: Lisa Lemke, Visit Sweden
    url: https://visitsweden.com/what-to-do/food-drink/recipes/traditional-swedish-meatballs-recipe
    niveau: A
    consulte_le: 2026-12-25
  - titre: Swedish meatballs in cream sauce (Köttbullar med gräddsås)
    auteur: Adam Liaw, SBS Food
    url: https://www.sbs.com.au/food/recipe/swedish-meatballs-in-cream-sauce-kottbullar-med-graddsas/fy7sm5tnd
    niveau: B
    consulte_le: 2026-12-25
---

En Suède, les köttbullar sont presque un plat national. On les sert avec une purée, une sauce brune, des airelles et souvent du concombre mariné.

Les sources s’accordent sur le mélange bœuf et porc et la chapelure trempée dans la crème. L’une fait revenir l’oignon, l’autre le râpe cru ; l’une lie la sauce à la fécule, l’autre à la farine. Cette fiche prend le plus court.
