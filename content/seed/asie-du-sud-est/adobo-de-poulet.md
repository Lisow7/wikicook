---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: adobo-de-poulet
langue: fr
titre: Adobo de poulet
nom_origine:
  texte: Adobong manok
  langue: tl
region: asie-du-sud-est
origine: [Philippines]
type: plat
statut: brouillon
accroche: "Du poulet mijoté dans le vinaigre, la sauce soja et l’ail : une sauce courte, acide et brillante."
portions: 4
preparation_min: 10
cuisson_min: 55
niveau: facile
prix: 1
materiel: [cocotte avec couvercle, saladier]
mots_cles: [adobo, Philippines, poulet, vinaigre, sauce soja, plat mijoté, facile]

ingredients:
  - groupe: L’adobo
    liste:
      - { id: poulet, nom: cuisses et pilons de poulet, quantite: 1.2, unite: kg }
      - { id: sauce-soja, nom: sauce soja, quantite: 8, unite: cl }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 8, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: vinaigre, nom: vinaigre de canne ou de cidre, quantite: 10, unite: cl }
      - { id: eau, nom: eau, quantite: 25, unite: cl }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 3, unite: piece }
      - { id: poivre-noir, nom: grains de poivre noir, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
  - groupe: Le service
    liste:
      - { id: riz, nom: riz blanc, quantite: 300, unite: g }

temps:
  - titre: La marinade
    duree_min: 35
    etapes:
      - texte: Mélanger {poulet}, {sauce-soja} et {ail}, puis laisser au réfrigérateur 30 min au moins.
        duree_min: 35
  - titre: La cuisson
    duree_min: 55
    etapes:
      - texte: Dorer le poulet égoutté dans {huile-neutre}, jusqu’à ce que la peau soit brune.
        duree_min: 8
        note: garder la marinade
      - texte: Verser {vinaigre} et bouillir sans remuer, jusqu’à ce que l’odeur ne pique plus le nez.
        duree_min: 3
      - texte: Ajouter la marinade, {eau}, {laurier}, {poivre-noir} et {sucre}, puis mijoter à couvert, jusqu’à ce que la viande soit tendre et cuite à cœur.
        duree_min: 30
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Bouillir à découvert, jusqu’à ce que la sauce soit brillante et nappe la viande.
        duree_min: 12
      - texte: Cuire {riz} pendant ce temps, jusqu’à ce que l’eau soit absorbée.
        duree_min: 15

conservation:
  - "4 jours au réfrigérateur : il est meilleur le lendemain."
  - "Le riz cuit à part : 1 jour, refroidi vite."
  - 2 mois au congélateur.
  - Pour réchauffer, 10 min à feu doux à couvert, bien chaud à cœur.

si_ca_rate:
  - probleme: La sauce est trop acide.
    solution: "Le vinaigre n’a pas assez bouilli : prolongez à découvert et ajoutez une pincée de sucre."
  - probleme: Elle est trop salée.
    solution: "Elle a trop réduit : détendez-la avec un peu d’eau."

remplacer:
  - de: poulet
    vers: poitrine de porc
    ratio: "1:1"
    effet: 45 min de plus. Moitié-moitié est très courant.
  - de: poulet
    vers: aubergines et champignons
    ratio: "1:1"
    effet: Version sans viande, 20 min de cuisson.
  - de: sauce soja
    vers: sel
    ratio: "8 cl pour 2 c. à café"
    effet: C’est l’adobo blanc, plus ancien, sans soja.

variantes:
  - nom: Au lait de coco
    texte: "L’adobo sa gata : ajoutez 20 cl de lait de coco à la fin."

conseils:
  - Le lendemain, effilochez les restes dans un riz sauté à l’ail.

sources:
  - titre: Filipino Chicken Adobo Recipe
    auteur: Vanjo Merano, Panlasang Pinoy
    url: https://panlasangpinoy.com/filipino-chicken-adobo-recipe/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Filipino chicken adobo
    auteur: Ricky Ocampo, SBS Food
    url: https://www.sbs.com.au/food/recipe/filipino-chicken-adobo/jic7cxqff
    niveau: B
    consulte_le: 2026-12-25
  - titre: Adobo Ahoy !
    auteur: Smithsonian Asian Pacific American Center
    url: https://apa.si.edu/picklesandtea/adobo-ahoy/
    niveau: A
    consulte_le: 2026-12-25
---

Le mot vient de l’espagnol et veut dire « marinade » : les colons du XVIe siècle ont donné ce nom à un plat cuit au vinaigre. La sauce soja est venue plus tard, avec les cuisines chinoises.

Les sources s’accordent sur l’ail, le laurier, le poivre et le vinaigre qu’on laisse bouillir sans remuer. La dose de vinaigre va de 7 à 25 cl pour quatre : cette fiche reste au plus doux.
