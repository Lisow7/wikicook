---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: samosas
langue: fr
titre: Samosas aux pommes de terre et petits pois
nom_origine:
  texte: समोसा
  transcription: samosā
  langue: hi
region: asie-du-sud
origine: [Inde, Pakistan]
type: entree
statut: brouillon
accroche: Douze chaussons dorés et croustillants, garnis de pommes de terre épicées et de petits pois.
portions: 6
preparation_min: 60
cuisson_min: 45
niveau: moyen
prix: 1
materiel: [rouleau à pâtisserie, casserole haute, écumoire, poêle]
mots_cles: [samosa, samosas, Inde, petits pois, pommes de terre, végétarien, friture, apéritif]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 250, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: ghee, nom: ghee, detail: fondu, quantite: 50, unite: g }
      - { id: eau, nom: eau, detail: froide, quantite: 11, unite: cl }
  - groupe: La garniture
    liste:
      - { id: pomme-de-terre, nom: pommes de terre, detail: en petits dés, quantite: 350, unite: g }
      - { id: petit-pois, nom: petits pois, quantite: 100, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: cumin, nom: graines de cumin, quantite: 1, unite: c_cafe }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 10, unite: g }
      - { id: piment-vert, nom: piment vert, pluriel: piments verts, detail: haché, quantite: 1, unite: piece, regle: a_gouter }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 2, unite: c_cafe }
      - { id: garam-masala, nom: garam masala, quantite: 0.5, unite: c_cafe }
      - { id: sel-garniture, lexique: sel, nom: sel, quantite: 0.75, unite: c_cafe, regle: a_gouter }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 0.5, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 10, unite: g }
  - groupe: La friture
    liste:
      - { id: huile-friture, lexique: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: l }

temps:
  - titre: La pâte
    duree_min: 40
    etapes:
      - texte: Frotter {farine-de-ble}, {sel} et {ghee} du bout des doigts, jusqu’à ce que le mélange ressemble à du sable.
        duree_min: 5
      - texte: Ajouter {eau} peu à peu et pétrir, jusqu’à ce que la pâte soit ferme et lisse.
        duree_min: 5
      - texte: Laisser reposer sous un torchon pendant la garniture.
        duree_min: 30
  - titre: La garniture
    duree_min: 25
    etapes:
      - texte: Cuire {pomme-de-terre} à l’eau salée et ajouter {petit-pois} à la fin, jusqu’à ce qu’un couteau entre sans effort.
        duree_min: 12
        note: puis égoutter
      - texte: Chauffer {huile-neutre} avec {cumin}, jusqu’à ce que les graines crépitent.
        duree_min: 2
      - texte: Ajouter {gingembre}, {piment-vert}, {coriandre-en-poudre}, {garam-masala}, {sel-garniture} et les légumes, jusqu’à ce que les épices embaument.
        duree_min: 3
      - texte: Écraser un peu avec le jus de {citron} et {coriandre}, puis laisser refroidir.
        duree_min: 8
  - titre: Le pliage
    duree_min: 20
    etapes:
      - texte: Diviser la pâte en six boules, étaler chacune en disque de 16 cm et couper en deux.
        duree_min: 8
      - texte: Former un cône avec chaque demi-disque, garnir d’une cuillère de farce, mouiller le bord et pincer, jusqu’à ce que tout soit bien fermé.
        duree_min: 12
  - titre: La friture
    duree_min: 30
    etapes:
      - texte: Chauffer {huile-friture} à 150 °C dans la casserole, remplie au tiers au plus.
        duree_min: 8
      - texte: Frire quatre samosas à la fois à feu doux en les tournant, jusqu’à ce qu’ils soient dorés et croustillants.
        duree_min: 10
        note: puis égoutter

conservation:
  - 2 jours au réfrigérateur, dans une boîte fermée.
  - 2 mois au congélateur, crus, congelés à plat.
  - Pour réchauffer, 10 min au four à 170 °C.

si_ca_rate:
  - probleme: La pâte fait des bulles et reste molle.
    solution: "L’huile était trop chaude : gardez 150 °C et prenez votre temps."
  - probleme: Les samosas s’ouvrent.
    solution: La garniture était chaude ou humide. Laissez-la refroidir et pincez deux fois le bord.

remplacer:
  - de: ghee
    vers: huile neutre
    ratio: "50 g pour 5 c. à soupe"
    effet: Sans lait, presque aussi croustillant.
  - de: pâte maison
    vers: feuilles de brick
    ratio: "12 samosas pour 12 feuilles"
    effet: Gain de 40 min, croûte plus fine. Contient du gluten.

variantes:
  - nom: Au four
    texte: "Badigeonnez d’huile et cuisez 30 min à 190 °C : plus sec, plus léger."
  - nom: À la viande
    texte: Remplacez les pommes de terre par 350 g d’agneau haché, bien cuit et sec.

conseils:
  - Servez avec une sauce au tamarin ou à la coriandre.

sources:
  - titre: Samosas (Fried Potato-Filled Pastries)
    auteur: Raghavan Iyer, Saveur
    url: https://www.saveur.com/article/recipes/samosas-fried-potato-filled-pastries
    niveau: A
    consulte_le: 2026-12-25
  - titre: Samosa Recipe (Punjabi Aloo Samosa)
    auteur: Dassana Amit, Dassana’s Veg Recipes
    url: https://www.vegrecipesofindia.com/samosa-recipe-punjabi-samosa
    niveau: B
    consulte_le: 2026-12-25
  - titre: Food’s holy triangle
    auteur: Sa’adia Reza, Dawn
    url: https://www.dawn.com/news/1157291/foods-holy-triangle
    niveau: B
    consulte_le: 2026-12-25
---

Le samosa vient d’Asie centrale et du monde persan, où on l’appelle sanbosag. Il arrive en Inde au temps du sultanat de Delhi, apporté par des cuisiniers ou des marchands.

Les sources s’accordent sur le pliage en cône et la garniture de pommes de terre et de petits pois. L’une prend du beurre et frit à 175 °C, l’autre du ghee et une huile plus douce : cette fiche suit la seconde, pour une croûte sans bulles.
