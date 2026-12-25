---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: poutine
langue: fr
titre: Poutine
region: ameriques
origine: [Canada, Québec]
type: plat
statut: brouillon
accroche: Des frites croustillantes, du fromage en grains qui couine et une sauce brune bien chaude.
portions: 4
preparation_min: 40
cuisson_min: 40
niveau: moyen
prix: 2
materiel: [casserole haute, casserole, écumoire, thermomètre de cuisine]
mots_cles: [poutine, Québec, Canada, frites, fromage en grains, sauce brune, street food]

ingredients:
  - groupe: Les frites
    liste:
      - { id: pomme-de-terre, nom: pommes de terre farineuses, detail: en bâtonnets de 1 cm, quantite: 1.2, unite: kg }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1.5, unite: l }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce brune
    liste:
      - { id: beurre, nom: beurre, quantite: 50, unite: g }
      - { id: echalote, nom: échalote, pluriel: échalotes, detail: hachée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: farine-de-ble, nom: farine de blé, quantite: 40, unite: g }
      - { id: bouillon, nom: bouillon de bœuf, quantite: 60, unite: cl }
      - { id: vinaigre, nom: vinaigre de cidre, quantite: 1, unite: c_cafe }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: Le montage
    liste:
      - { id: fromage-en-grains, nom: fromage en grains, quantite: 300, unite: g }

temps:
  - titre: Les pommes de terre
    duree_min: 45
    etapes:
      - texte: Tremper {pomme-de-terre} dans l’eau froide, jusqu’à ce que l’eau soit trouble.
        duree_min: 30
        note: puis bien sécher
      - texte: Frire en deux fois dans {huile-neutre} à 160 °C, jusqu’à ce que les frites soient tendres et encore pâles.
        duree_min: 12
        note: puis égoutter
  - titre: La sauce brune
    duree_min: 20
    etapes:
      - texte: Faire fondre {beurre}, {echalote} et {ail}, jusqu’à ce que l’échalote soit dorée.
        duree_min: 5
      - texte: Ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange ait la couleur du caramel.
        duree_min: 4
      - texte: Verser {bouillon} peu à peu, {vinaigre} et {poivre-noir}, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 10
  - titre: Le montage
    duree_min: 15
    etapes:
      - texte: Frire encore à 180 °C, jusqu’à ce que les frites soient dorées et croustillantes.
        duree_min: 8
      - texte: Saler les frites avec {sel} et répartir dans les assiettes.
        duree_min: 1
      - texte: Ajouter {fromage-en-grains}, puis verser la sauce brûlante et servir aussitôt.
        duree_min: 2

conservation:
  - 3 jours au réfrigérateur pour la sauce seule.
  - 2 mois au congélateur, les frites après le premier bain.
  - Pour réchauffer la sauce, 5 min à feu doux avec un peu de bouillon.

si_ca_rate:
  - probleme: Les frites sont molles.
    solution: "Séchez-les mieux et faites deux bains : le premier cuit, le second croustille."
  - probleme: Le fromage fond en flaque.
    solution: "Il était trop froid ou trop petit : sortez-le 30 min avant, en gros morceaux."

remplacer:
  - de: fromage en grains
    vers: mozzarella en bloc, bien égouttée
    ratio: "1:1"
    effet: Fond plus vite et ne couine pas. Contient du lait.
  - de: bouillon de bœuf
    vers: bouillon de champignons
    ratio: "1:1"
    effet: Version sans viande.
  - de: frites maison
    vers: frites surgelées au four
    ratio: "1,2 kg pour 900 g"
    effet: Prêt en 35 min, moins gras.

variantes:
  - nom: Galvaude
    texte: Ajoutez du poulet effiloché et des petits pois.
  - nom: Italienne
    texte: Remplacez la sauce brune par une sauce à la viande.

conseils:
  - Ne remplissez jamais la casserole d’huile à plus d’un tiers, et restez à côté.

sources:
  - titre: Poutine
    auteur: L’Encyclopédie canadienne
    url: https://thecanadianencyclopedia.ca/fr/article/poutine
    niveau: A
    consulte_le: 2026-12-25
  - titre: Poutine with homemade gravy
    auteur: Ricardo Cuisine
    url: https://www.ricardocuisine.com/en/recipes/4853-poutine-with-homemade-gravy
    niveau: B
    consulte_le: 2026-12-25
  - titre: Fries with gravy and cheese curds (poutine)
    auteur: Dominic Smith, SBS Food
    url: https://www.sbs.com.au/food/recipe/fries-with-gravy-and-cheese-curds-poutine/l4wv4032p
    niveau: B
    consulte_le: 2026-12-25
---

La poutine naît dans les casse-croûte du Centre-du-Québec à la fin des années 1950. Fernand Lachance, à Warwick, dit avoir mêlé frites et fromage en 1957 ; Jean-Paul Roy, à Drummondville, revendique la version avec sauce, en 1964.

Les sources s’accordent sur la double friture et une sauce brune versée au dernier moment. Ricardo frit à 170 puis 180 °C, SBS à 160 puis 180 °C.
