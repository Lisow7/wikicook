---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: brownies
langue: fr
titre: Brownies
region: ameriques
origine: [États-Unis, Chicago]
type: dessert
statut: brouillon
accroche: Un gâteau dense et fondant au chocolat noir et aux noix, à la croûte fine et craquelée.
portions: 12
preparation_min: 15
cuisson_min: 25
niveau: facile
prix: 2
materiel: [moule carré de 20 cm, papier cuisson, saladier, fouet]
mots_cles: [brownie, brownies, chocolat, noix, goûter, gâteau]

ingredients:
  - groupe: Les brownies
    liste:
      - { id: chocolat-noir, nom: chocolat noir, quantite: 200, unite: g }
      - { id: beurre, nom: beurre, quantite: 150, unite: g }
      - { id: sucre, nom: sucre, quantite: 200, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: vanille, nom: extrait de vanille, quantite: 1, unite: c_cafe }
      - { id: farine-de-ble, nom: farine de blé, quantite: 90, unite: g }
      - { id: cacao, nom: cacao en poudre non sucré, quantite: 2, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: noix, nom: cerneaux de noix, detail: en morceaux, quantite: 100, unite: g }

temps:
  - titre: La pâte
    duree_min: 15
    etapes:
      - texte: Faire fondre {chocolat-noir} et {beurre} au bain-marie, jusqu’à ce que le mélange soit lisse et brillant.
        duree_min: 5
      - texte: Fouetter {sucre}, {oeuf} et {vanille} vivement, jusqu’à ce que le mélange mousse et pâlisse.
        duree_min: 3
      - texte: Verser le chocolat tiède en mélangeant, jusqu’à ce que la couleur soit uniforme.
        duree_min: 1
      - texte: Incorporer {farine-de-ble}, {cacao}, {sel} et {noix} à la spatule, jusqu’à ce qu’il n’y ait plus de farine visible.
        duree_min: 2
        note: sans insister
  - titre: La cuisson
    duree_min: 85
    etapes:
      - texte: Verser dans le moule garni de papier et cuire au four à 170 °C, jusqu’à ce que les bords soient pris et le centre encore tendre.
        duree_min: 25
      - texte: Laisser refroidir dans le moule, jusqu’à ce que les parts se coupent net.
        duree_min: 60

conservation:
  - 4 jours à température ambiante, dans une boîte fermée.
  - 3 mois au congélateur, en parts.

si_ca_rate:
  - probleme: Ils sont secs.
    solution: "Trop cuits : sortez-les quand un couteau ressort avec des miettes humides, pas propre."
  - probleme: La croûte ne craquelle pas.
    solution: Fouettez plus longtemps le sucre et les œufs, il doit presque fondre.

remplacer:
  - de: noix
    vers: pépites de chocolat
    ratio: "1:1"
    effet: Sans morceaux croquants, plus chocolaté.
  - de: farine
    vers: poudre d’amande
    ratio: "1:1"
    effet: Plus fondant et plus fragile. Contient des fruits à coque.
  - de: beurre
    vers: huile neutre
    ratio: "150 g pour 12 cl"
    effet: Plus moelleux, sans le goût du beurre.

variantes:
  - nom: Au caramel
    texte: Versez 4 c. à soupe de caramel au beurre salé sur la pâte et faites des volutes au couteau.

conseils:
  - Servez tiède avec une boule de glace à la vanille.

sources:
  - titre: The Palmer House Brownie Recipe
    auteur: Chicago History Museum
    url: https://www.chicagohistory.org/the-palmer-house-brownie-recipe/
    niveau: A
    consulte_le: 2026-12-25
  - titre: The Evolution of the Brownie
    auteur: Sam Bilton, Comfortably Hungry
    url: https://comfortablyhungry.substack.com/p/the-evolution-of-the-brownie
    niveau: B
    consulte_le: 2026-12-25
---

L’histoire la plus connue les fait naître en 1893 à l’hôtel Palmer House de Chicago : Bertha Palmer aurait demandé un dessert facile à emporter pour l’Exposition universelle. Un livre de 1896 donne aussi des « brownies », mais à la mélasse, sans chocolat.

Les sources s’accordent sur beaucoup de sucre et de beurre, peu de farine et des noix. La version du Palmer House est nappée d’abricot : cette fiche s’en passe, comme presque toutes aujourd’hui.
