---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: coq-au-vin
langue: fr
titre: Coq au vin
region: europe
origine: [France, Bourgogne]
type: plat
statut: brouillon
accroche: De la volaille mijotée au vin rouge, avec des lardons, des champignons et des petits oignons.
portions: 6
preparation_min: 35
cuisson_min: 105
niveau: moyen
prix: 2
materiel: [cocotte avec couvercle, saladier, passoire, écumoire]
mots_cles: [coq au vin, poulet, vin rouge, Bourgogne, plat mijoté, dimanche]

ingredients:
  - groupe: La marinade
    liste:
      - { id: poulet, nom: coq ou poulet fermier, detail: en morceaux, quantite: 1.8, unite: kg }
      - { id: vin-rouge, nom: vin rouge, quantite: 75, unite: cl }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en rondelles, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en quartiers, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: bouquet-garni, nom: bouquet garni, pluriel: bouquets garnis, quantite: 1, unite: piece }
  - groupe: La garniture
    liste:
      - { id: lardons, nom: lardons fumés, quantite: 150, unite: g }
      - { id: petit-oignon, lexique: oignon, nom: petits oignons grelots, detail: épluchés, quantite: 250, unite: g }
      - { id: champignon-de-paris, nom: champignons de Paris, detail: en deux ou en quatre, quantite: 300, unite: g }
  - groupe: La sauce
    liste:
      - { id: beurre, nom: beurre, quantite: 30, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 40, unite: g }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 1, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: bouillon, nom: bouillon de volaille, quantite: 25, unite: cl }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: persil-plat, nom: persil plat, detail: ciselé, quantite: 10, unite: g }

temps:
  - titre: La marinade
    duree_min: 735
    etapes:
      - texte: Couvrir {poulet} avec {vin-rouge}, {carotte}, {oignon} et {bouquet-garni}, puis laisser une nuit au réfrigérateur.
        duree_min: 720
      - texte: Égoutter en gardant le vin, puis sécher les morceaux avec du papier absorbant.
        duree_min: 10
  - titre: La garniture
    duree_min: 15
    etapes:
      - texte: Dorer {lardons} dans la cocotte, sans matière grasse, jusqu’à ce que les bords soient croustillants.
        duree_min: 5
        note: puis réserver
      - texte: Dorer {petit-oignon} et {champignon-de-paris} dans le même gras, jusqu’à ce qu’ils soient bien colorés.
        duree_min: 10
        note: puis réserver avec les lardons
  - titre: La cuisson
    duree_min: 95
    etapes:
      - texte: Dorer les morceaux de volaille avec {beurre}, jusqu’à ce que la peau soit brune de tous les côtés.
        duree_min: 12
        note: en deux fois
      - texte: Ajouter {farine-de-ble}, {concentre-de-tomate} et {ail}, puis remuer, jusqu’à ce que la farine blondisse.
        duree_min: 3
      - texte: Verser le vin et les légumes de la marinade, {bouillon}, {sel} et {poivre-noir}, puis gratter le fond, jusqu’à ce que la sauce bouille.
        duree_min: 5
      - texte: Couvrir et mijoter à feu doux, jusqu’à ce que la chair se détache presque de l’os.
        duree_min: 60
        note: "2 h pour un vrai coq · avec une sonde : 74 °C au plus épais"
      - texte: Ajouter la garniture et laisser mijoter à découvert, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 15
      - texte: Parsemer de {persil-plat} et servir.
        duree_min: 1

conservation:
  - "3 jours au réfrigérateur : il est encore meilleur le lendemain."
  - 2 mois au congélateur.
  - Pour réchauffer, 20 min à feu doux, à couvert, bien chaud à cœur.

si_ca_rate:
  - probleme: La sauce est aigre.
    solution: Laissez-la réduire à découvert, puis ajoutez un carré de chocolat noir ou une pincée de sucre.
  - probleme: La sauce est trop liquide.
    solution: Sortez la viande et faites bouillir la sauce 10 min à feu vif.

remplacer:
  - de: vin rouge
    vers: bouillon de volaille et 2 c. à soupe de vinaigre
    ratio: "1:1"
    effet: Sans alcool, plus doux.
  - de: lardons
    vers: champignons, 150 g de plus
    effet: Sans porc, moins fumé.

variantes:
  - nom: Au vin blanc
    texte: "Un riesling et 20 cl de crème à la fin : c’est la version alsacienne."

conseils:
  - Servez avec des pâtes fraîches ou une purée.
  - "Choisissez un vin que vous boiriez : un pinot noir jeune suffit."

sources:
  - titre: Coq au vin
    auteur: Hachette Vins
    url: https://www.hachette-vins.com/cuisine-vins/64/coq-au-vin/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Coq au Vin
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/coq-au-vin/
    niveau: B
    consulte_le: 2026-12-25
---

Le plat servait à attendrir un vieux coq, à la chair ferme : le vin et une longue cuisson en venaient à bout. Aujourd’hui, un poulet fermier cuit deux fois plus vite.

Les sources s’accordent sur les lardons, les champignons et une bouteille entière de vin. L’une marine la viande une nuit, l’autre non ; l’une lie avec de la farine, l’autre avec de la chapelure et du chocolat. Cette fiche garde la marinade et la farine.
