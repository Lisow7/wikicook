---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: gyoza
langue: fr
titre: Gyoza au porc
nom_origine:
  texte: 餃子
  transcription: gyōza
  langue: ja
region: asie-de-l-est
origine: [Japon]
type: plat
statut: brouillon
accroche: Des raviolis au porc et au chou, dorés dessous et moelleux dessus, à tremper dans une sauce soja.
portions: 4
preparation_min: 50
cuisson_min: 20
niveau: moyen
prix: 2
materiel: [saladier, grande poêle avec couvercle, plaque]
mots_cles: [gyoza, raviolis, Japon, porc, chou, vapeur]

ingredients:
  - groupe: La farce
    liste:
      - { id: chou-blanc, nom: chou blanc, detail: haché très fin, quantite: 250, unite: g }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: porc-hache, nom: porc haché, quantite: 300, unite: g }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: hachées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 10, unite: g }
      - { id: sauce-soja, nom: sauce soja, quantite: 1, unite: c_soupe }
      - { id: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 1, unite: c_soupe }
  - groupe: Les raviolis
    liste:
      - { id: feuille-de-gyoza, nom: feuille de gyoza, pluriel: feuilles de gyoza, quantite: 40, unite: piece }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 12, unite: cl }
  - groupe: La sauce
    liste:
      - { id: soja-sauce, lexique: sauce-soja, nom: sauce soja, quantite: 4, unite: c_soupe }
      - { id: vinaigre-de-riz, nom: vinaigre de riz, quantite: 4, unite: c_soupe }

temps:
  - titre: La farce
    duree_min: 30
    etapes:
      - texte: Mélanger {chou-blanc} et {sel}, jusqu’à ce que le chou rende son eau.
        duree_min: 20
        note: puis le presser fort dans les mains
      - texte: Malaxer {porc-hache}, {ciboule}, {ail}, {gingembre}, {sauce-soja} et {huile-de-sesame}, puis le chou, jusqu’à ce que la farce colle aux doigts.
        duree_min: 5
  - titre: Le pliage
    duree_min: 25
    etapes:
      - texte: Garnir {feuille-de-gyoza} d’une cuillère à café bombée de farce, mouiller le bord et plier, jusqu’à ce que les bords soient bien soudés.
        duree_min: 25
        note: trois ou quatre plis suffisent
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Chauffer {huile-neutre} dans la poêle et poser les gyoza debout, jusqu’à ce que le dessous soit doré.
        duree_min: 3
        note: en deux fois
      - texte: Verser {eau}, couvrir aussitôt et cuire, jusqu’à ce que l’eau soit évaporée.
        duree_min: 5
        note: "la moitié de l’eau par poêlée · avec une sonde : 71 °C au centre"
      - texte: Découvrir, jusqu’à ce que le dessous soit de nouveau croustillant.
        duree_min: 2
      - texte: Mélanger {soja-sauce} et {vinaigre-de-riz} pour la sauce.
        duree_min: 1

conservation:
  - 1 mois au congélateur, crus, congelés à plat avant d’être mis en sachet.
  - 2 jours au réfrigérateur, cuits.
  - "Pour cuire des gyoza congelés, ne les décongelez pas : ajoutez 2 min sous le couvercle."

si_ca_rate:
  - probleme: Ils collent à la poêle.
    solution: "Attendez que le fond soit bien doré : ils se détachent seuls."
  - probleme: Ils s’ouvrent à la cuisson.
    solution: Moins de farce, un bord bien mouillé et pas d’air à l’intérieur.

remplacer:
  - de: porc haché
    vers: cuisse de poulet hachée
    ratio: "1:1"
    effet: "Plus légère : ajoutez 1 c. à soupe d’huile."
  - de: porc haché
    vers: tofu ferme émietté et champignons
    ratio: "1:1"
    effet: Version sans viande, à bien presser. Contient du soja.
  - de: chou blanc
    vers: chou chinois
    ratio: "1:1"
    effet: "Plus juteux : pressez-le bien."

variantes:
  - nom: Pochés
    texte: "5 min dans l’eau bouillante, servis avec la même sauce : c’est la façon chinoise la plus courante."

conseils:
  - Une goutte d’huile pimentée dans la sauce la réveille.
  - Couvrez les feuilles d’un torchon humide pendant le pliage.

sources:
  - titre: Gyoza
    auteur: Namiko Hirasawa Chen, Just One Cookbook
    url: https://www.justonecookbook.com/gyoza/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Mum’s gyoza
    auteur: Nagi Maehashi, SBS Food
    url: https://www.sbs.com.au/food/recipe/mums-gyoza/ub54ahhuf
    niveau: B
    consulte_le: 2026-12-25
---

Les gyoza sont les cousins japonais des jiaozi chinois. Ils sont devenus courants au Japon après la Seconde Guerre mondiale, avec le retour des Japonais installés en Mandchourie.

Les sources s’accordent sur le chou salé puis pressé, et sur la cuisson en trois temps : dorer, étuver, dorer. L’une met de la ciboulette à l’ail, l’autre de l’ail et des shiitakés ; cette fiche garde l’ail, plus facile à trouver.
