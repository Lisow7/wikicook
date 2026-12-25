---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: bortsch
langue: fr
titre: Bortsch
nom_origine:
  texte: Борщ
  transcription: borchtch
  langue: uk
region: europe
origine: [Ukraine]
type: plat
statut: brouillon
accroche: Une soupe rouge vif à la betterave, au bœuf et au chou, servie avec de la crème aigre et de l’aneth.
portions: 6
preparation_min: 30
cuisson_min: 135
niveau: facile
prix: 1
materiel: [grande marmite, poêle, râpe]
mots_cles: [bortsch, borchtch, soupe, betterave, Ukraine, chou, hiver]

ingredients:
  - groupe: Le bouillon
    liste:
      - { id: boeuf, nom: plat de côtes de bœuf, quantite: 600, unite: g }
      - { id: eau, nom: eau, quantite: 2.5, unite: l }
      - { id: oignon-bouillon, lexique: oignon, nom: oignon, pluriel: oignons, detail: "entier, épluché", quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
  - groupe: Les légumes
    liste:
      - { id: betterave, nom: betteraves crues, detail: en bâtonnets, quantite: 400, unite: g }
      - { id: pomme-de-terre, nom: pommes de terre, detail: en dés, quantite: 400, unite: g }
      - { id: huile-neutre, nom: huile de tournesol, elision: true, quantite: 3, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: vinaigre, nom: vinaigre de vin, quantite: 2, unite: c_soupe }
      - { id: chou-blanc, nom: chou blanc, detail: en fines lanières, quantite: 300, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
  - groupe: Le service
    liste:
      - { id: creme-aigre, nom: crème aigre, quantite: 20, unite: cl }
      - { id: aneth, nom: aneth, detail: ciselé, quantite: 20, unite: g }

temps:
  - titre: Le bouillon
    duree_min: 100
    etapes:
      - texte: Porter à ébullition {boeuf}, {eau}, {oignon-bouillon}, {laurier} et {sel}, puis écumer, jusqu’à ce que le bouillon soit clair.
        duree_min: 10
      - texte: Mijoter à feu doux, jusqu’à ce que la viande se détache de l’os.
        duree_min: 90
        note: puis retirer l’oignon et effilocher la viande
  - titre: Les légumes
    duree_min: 50
    etapes:
      - texte: Ajouter {betterave} et {pomme-de-terre} au bouillon, jusqu’à ce que la betterave soit tendre.
        duree_min: 25
      - texte: Faire revenir {oignon} et {carotte} dans {huile-neutre} à côté, jusqu’à ce que la carotte caramélise un peu.
        duree_min: 7
      - texte: Ajouter {concentre-de-tomate} et {vinaigre} dans la poêle, jusqu’à ce que le mélange épaississe.
        duree_min: 3
      - texte: Verser la poêle et {chou-blanc} dans la soupe, jusqu’à ce que le chou soit tendre, encore un peu ferme.
        duree_min: 10
      - texte: Ajouter {ail} et la viande, puis laisser reposer hors du feu, à couvert.
        duree_min: 5
      - texte: Servir avec {creme-aigre} et {aneth}.
        duree_min: 1

conservation:
  - "4 jours au réfrigérateur, sans la crème : le goût se fond."
  - 3 mois au congélateur, sans la crème ni les pommes de terre.
  - Pour réchauffer, 10 min à feu doux, sans gros bouillons.

si_ca_rate:
  - probleme: La soupe devient brune.
    solution: "Le vinaigre fixe le rouge : ajoutez-en 1 c. à soupe et ne laissez pas bouillir longtemps."
  - probleme: Elle est trop sucrée.
    solution: Ajoutez du vinaigre ou du jus de citron, puis du sel.

remplacer:
  - de: bœuf
    vers: haricots rouges cuits et bouillon de légumes
    ratio: "600 g pour 400 g"
    effet: "Version sans viande : comptez 45 min en tout."
  - de: crème aigre
    vers: yaourt grec
    ratio: "1:1"
    effet: Plus léger, un peu moins acide.
  - de: betteraves crues
    vers: betteraves cuites sous vide
    ratio: "1:1"
    effet: À ajouter avec le chou. Couleur plus pâle.

variantes:
  - nom: Bortsch vert
    texte: "Au printemps : de l’oseille, des œufs durs et des pommes de terre, sans betterave."

conseils:
  - Servez avec du pain noir ou des petits pains à l’ail, les pampouchky.
  - "Râpez la betterave avec des gants : elle tache les doigts."

sources:
  - titre: Ukrainian beetroot broth (Borshch)
    auteur: Olia Hercules, SBS Food
    url: https://www.sbs.com.au/food/recipe/ukrainian-beetroot-broth-borshch/yy1owd2a1
    niveau: A
    consulte_le: 2026-12-25
  - titre: Culture of Ukrainian borscht cooking
    auteur: Unesco
    url: https://ich.unesco.org/en/RL/culture-of-ukrainian-borscht-cooking-01852
    niveau: A
    consulte_le: 2026-12-25
  - titre: Ukrainian Borscht
    auteur: Falstaff
    url: https://www.falstaff.com/nordics/recipes/cooking/ukrainian-borscht
    niveau: B
    consulte_le: 2026-12-25
---

La culture du bortsch ukrainien est inscrite depuis 2022 sur la liste du patrimoine immatériel à sauvegarder d’urgence de l’Unesco. Le plat se cuisine aussi en Pologne, en Russie et en Lituanie, et chaque famille a sa recette.

Les sources s’accordent sur la betterave, le chou et une base de carotte et d’oignon revenus à la poêle, la « zasmajka ». L’une ajoute des haricots rouges et du poivron, l’autre du vinaigre et un bouillon d’os.
