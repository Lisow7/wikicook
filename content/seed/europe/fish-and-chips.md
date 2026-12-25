---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: fish-and-chips
langue: fr
titre: Fish and chips
region: europe
origine: [Royaume-Uni, Angleterre]
type: plat
statut: brouillon
accroche: Du cabillaud dans une pâte à la bière, croustillante, avec des frites épaisses cuites deux fois.
portions: 4
preparation_min: 40
cuisson_min: 40
niveau: moyen
prix: 2
materiel: [casserole haute, thermomètre de cuisine, écumoire, saladier, fouet]
mots_cles: [fish and chips, poisson frit, frites, cabillaud, bière, pub]

ingredients:
  - groupe: Les frites
    liste:
      - { id: pomme-de-terre, nom: pommes de terre à frites, detail: "en bâtonnets de 1,5 cm", quantite: 1.2, unite: kg }
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: pour la friture, quantite: 1.5, unite: l }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: Le poisson
    liste:
      - { id: poisson-blanc, nom: dos de cabillaud, detail: en 4 morceaux, quantite: 700, unite: g }
      - { id: farine-poisson, lexique: farine-de-ble, nom: farine de blé, detail: pour enrober, quantite: 40, unite: g }
  - groupe: La pâte à la bière
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 200, unite: g }
      - { id: levure-chimique, nom: levure chimique, quantite: 1, unite: c_cafe, regle: exact }
      - { id: sel-pate, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: biere, nom: bière blonde, detail: très froide, quantite: 28, unite: cl }
  - groupe: Pour servir
    liste:
      - { id: vinaigre, nom: vinaigre de malt, quantite: 2, unite: c_soupe, facultatif: true }

temps:
  - titre: Les frites, premier bain
    duree_min: 45
    etapes:
      - texte: Rincer {pomme-de-terre}, puis sécher dans un torchon, jusqu’à ce que les bâtonnets soient bien secs.
        duree_min: 10
      - texte: Chauffer {huile-neutre} à 140 °C dans la casserole, remplie au tiers au plus.
        duree_min: 10
      - texte: Frire les frites en deux fois, jusqu’à ce qu’elles soient tendres, sans colorer.
        duree_min: 7
        note: puis égoutter
      - texte: Laisser refroidir, jusqu’à ce que la surface soit sèche.
        duree_min: 10
  - titre: Le poisson
    duree_min: 20
    etapes:
      - texte: Fouetter {farine-de-ble}, {levure-chimique}, {sel-pate} et {biere}, jusqu’à ce que la pâte nappe le doigt.
        duree_min: 3
        note: quelques grumeaux ne gênent pas
      - texte: Sécher {poisson-blanc}, puis enrober avec {farine-poisson}.
        duree_min: 2
      - texte: Tremper le poisson dans la pâte et frire à 180 °C, deux morceaux à la fois, jusqu’à ce que la croûte soit brun doré.
        duree_min: 6
  - titre: Les frites, second bain
    duree_min: 10
    etapes:
      - texte: Frire de nouveau les frites à 180 °C, jusqu’à ce qu’elles soient dorées et croustillantes.
        duree_min: 4
      - texte: Égoutter sur du papier absorbant, saler avec {sel} et arroser avec {vinaigre}.
        duree_min: 1

conservation:
  - 1 jour au réfrigérateur. La croûte ne se garde pas croustillante.
  - Pour réchauffer, 10 min au four à 200 °C, sur une grille.

si_ca_rate:
  - probleme: La pâte se détache du poisson.
    solution: "Le poisson était humide : séchez-le bien et farinez-le avant de le tremper."
  - probleme: C’est gras.
    solution: L’huile n’était pas assez chaude. Laissez-la remonter à 180 °C entre deux bains.

remplacer:
  - de: cabillaud
    vers: églefin, lieu ou merlu
    ratio: "1:1"
    effet: Aussi bons, souvent moins chers.
  - de: bière blonde
    vers: eau pétillante très froide
    ratio: "1:1"
    effet: Sans alcool, goût plus neutre.

variantes:
  - nom: Au four
    texte: "Pour les frites : 35 min à 210 °C avec 2 c. à soupe d’huile, en retournant une fois."

conseils:
  - Servez avec des petits pois écrasés à la menthe et une sauce tartare.
  - Ne quittez jamais une friture des yeux. Si l’huile prend feu, coupez la chaleur et couvrez, jamais d’eau.

sources:
  - titre: Fish and triple-cooked chips
    auteur: Luke Mackay, Borough Market
    url: https://boroughmarket.org.uk/recipes/fish-triple-cooked-chips/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Classic English fish and chips
    auteur: Sue Pearson, SBS Food
    url: https://www.sbs.com.au/food/recipe/classic-english-fish-and-chips/m8kaxtoyc
    niveau: B
    consulte_le: 2026-12-25
---

Le plat le plus connu des bords de mer britanniques se mange dans du papier, avec du sel et du vinaigre de malt.

Les deux sources font lever la pâte à la bière avec de la levure de boulanger et cuisent les frites en deux ou trois fois. Cette fiche prend de la levure chimique, prête tout de suite, et deux bains de friture, qui suffisent à la maison.
