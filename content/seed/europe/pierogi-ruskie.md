---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pierogi-ruskie
langue: fr
titre: Pierogi aux pommes de terre et au fromage
nom_origine:
  texte: Pierogi ruskie
  langue: pl
region: europe
origine: [Pologne, Ukraine]
type: plat
statut: brouillon
accroche: Des raviolis tendres, garnis de pommes de terre et de fromage frais, avec des oignons dorés au beurre.
portions: 6
preparation_min: 60
cuisson_min: 45
niveau: moyen
prix: 1
materiel: [grande casserole, presse-purée, rouleau à pâtisserie, emporte-pièce de 8 cm, poêle, écumoire]
mots_cles: [pierogi, Pologne, raviolis, pommes de terre, fromage, végétarien, Noël]

ingredients:
  - groupe: La farce
    liste:
      - { id: pomme-de-terre, nom: pommes de terre farineuses, detail: "pelées, en morceaux", quantite: 600, unite: g }
      - { id: beurre, nom: beurre, quantite: 60, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: fromage-blanc-egoutte, nom: fromage blanc égoutté (twaróg), quantite: 250, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 500, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: sel-pate, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau, detail: chaude, quantite: 20, unite: cl }
  - groupe: Le service
    liste:
      - { id: creme-aigre, nom: crème aigre, quantite: 15, unite: cl }

temps:
  - titre: La farce
    duree_min: 45
    etapes:
      - texte: Cuire {pomme-de-terre} à l’eau salée, jusqu’à ce qu’un couteau entre sans effort.
        duree_min: 18
        note: bien égoutter
      - texte: Dorer {oignon} dans {beurre} à feu doux, jusqu’à ce que l’oignon soit brun doré.
        duree_min: 15
      - texte: Écraser les pommes de terre avec {fromage-blanc-egoutte}, {sel}, {poivre-noir} et un tiers des oignons, puis laisser refroidir.
        duree_min: 5
  - titre: La pâte
    duree_min: 40
    etapes:
      - texte: Mélanger {farine-de-ble}, {oeuf}, {huile-neutre}, {sel-pate} et {eau}, puis pétrir, jusqu’à ce que la pâte soit lisse et souple.
        duree_min: 8
      - texte: Laisser reposer sous un saladier retourné.
        duree_min: 30
  - titre: Le pliage et la cuisson
    duree_min: 45
    etapes:
      - texte: Étaler à 2 ou 3 mm, découper des disques, garnir d’une cuillère à café bombée et pincer, jusqu’à ce que le bord soit bien fermé.
        duree_min: 25
      - texte: Cuire par dix dans l’eau frémissante salée, jusqu’à ce qu’ils remontent.
        duree_min: 15
        note: les laisser 2 min de plus, puis égoutter
      - texte: Servir avec le reste des oignons au beurre et {creme-aigre}.
        duree_min: 3

conservation:
  - 2 jours au réfrigérateur, cuits et beurrés.
  - 3 mois au congélateur, crus, congelés à plat puis mis en sac.
  - "Pour réchauffer, 5 min à la poêle avec du beurre : ils croustillent."

si_ca_rate:
  - probleme: Les pierogi s’ouvrent dans l’eau.
    solution: Il restait de la farine ou de la farce sur le bord. Mouillez-le un peu et pincez deux fois.
  - probleme: La pâte se rétracte.
    solution: "Elle manque de repos : couvrez-la 15 min de plus."

remplacer:
  - de: fromage blanc égoutté
    vers: ricotta égouttée ou feta
    ratio: "1:1"
    effet: "Ricotta : plus douce. Feta : ne salez pas. Contiennent du lait."
  - de: beurre
    vers: huile, avec des oignons bien dorés
    ratio: "1:1"
    effet: Moins de lait ; le fromage de la farce en contient toujours.

variantes:
  - nom: Chou et champignons
    texte: "La version de Noël : choucroute rincée et champignons des bois hachés, sans fromage."
  - nom: Aux lardons
    texte: Ajoutez 150 g de lardons grillés sur les oignons.

conseils:
  - "Préparez la farce la veille : froide, elle est plus facile à enfermer."

sources:
  - titre: Pierogi ruskie
    auteur: Goethe-Institut, famille Kulpa de Nysa
    url: https://www.goethe.de/resources/files/pdf224/pierogi-nysa-przepis1.pdf
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pierogi ruskie recipe
    auteur: Ren Behan, Great British Chefs
    url: https://www.greatbritishchefs.com/recipes/pierogi-ruskie-recipe
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pierogi Ruskie (Polish Dumplings)
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/pierogi-ruskie-polish-dumplings/
    niveau: B
    consulte_le: 2026-12-25
---

Ces pierogi viennent des Kresy, d’anciennes terres de l’est de la Pologne, aujourd’hui surtout en Ukraine. « Ruskie » n’y veut pas dire « russe » mais « de Ruthénie ».

Les recettes polonaises prennent du twaróg, un fromage frais acide. RecipeTin Eats le remplace par du cheddar, plus facile à trouver. Cette fiche garde le fromage frais.
