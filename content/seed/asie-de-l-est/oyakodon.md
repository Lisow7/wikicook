---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: oyakodon
langue: fr
titre: Oyakodon
nom_origine:
  texte: 親子丼
  transcription: oyakodon
  langue: ja
region: asie-de-l-est
origine: [Japon]
type: plat
statut: brouillon
accroche: Du poulet et de l’oignon mijotés dans un bouillon sucré-salé, liés à l’œuf à peine pris, sur un bol de riz chaud.
portions: 2
preparation_min: 15
cuisson_min: 10
niveau: facile
prix: 2
materiel: [petite poêle avec couvercle, bols]
mots_cles: [oyakodon, donburi, poulet, œuf, Japon, bol de riz]

ingredients:
  - groupe: Le bouillon
    liste:
      - { id: dashi, nom: dashi, detail: bouillon japonais, quantite: 12, unite: cl }
      - { id: sauce-soja, nom: sauce soja, quantite: 2, unite: c_soupe }
      - { id: mirin, nom: mirin, quantite: 2, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 2, unite: c_cafe }
  - groupe: La garniture
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en fines lamelles, quantite: 0.5, unite: piece, regle: entier_ou_moitie }
      - { id: poulet, nom: cuisses de poulet désossées, detail: "sans peau, en bouchées", quantite: 300, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: ciboule, nom: ciboule, pluriel: ciboules, detail: émincées, quantite: 2, unite: piece }
  - groupe: Pour servir
    liste:
      - { id: riz, nom: riz japonais cuit, detail: chaud, quantite: 500, unite: g }

temps:
  - titre: Le poulet
    duree_min: 8
    etapes:
      - texte: Mélanger {dashi}, {sauce-soja}, {mirin} et {sucre}, jusqu’à ce que le sucre soit dissous.
        duree_min: 1
      - texte: Étaler {oignon} dans la poêle, verser le bouillon et porter à frémissement, jusqu’à ce que l’oignon commence à ramollir.
        duree_min: 2
      - texte: Ajouter {poulet} et cuire à feu moyen-doux en retournant à mi-cuisson, jusqu’à ce que la chair soit blanche à cœur.
        duree_min: 5
  - titre: L’œuf
    duree_min: 3
    etapes:
      - texte: Battre à peine {oeuf} à la fourchette, juste pour casser les jaunes, sans les mélanger tout à fait.
        duree_min: 1
      - texte: Verser les deux tiers de l’œuf en cercle sur le poulet, puis couvrir, jusqu’à ce que les blancs commencent à prendre.
        duree_min: 1
      - texte: Verser le reste de l’œuf et parsemer de {ciboule}, puis couvrir, jusqu’à ce que l’œuf soit pris mais encore crémeux.
        duree_min: 1
      - texte: Faire glisser la garniture et son bouillon sur {riz} réparti dans les bols, puis servir aussitôt.

conservation:
  - Il se mange tout de suite ; l’œuf ne supporte pas d’être réchauffé.
  - Le poulet mijoté dans son bouillon, sans l’œuf, se garde 2 jours au réfrigérateur.

si_ca_rate:
  - probleme: L’œuf est dur et caoutchouteux.
    solution: Il a trop cuit. Coupez le feu dès que les blancs sont presque pris ; la chaleur du riz finit la cuisson.
  - probleme: Le bol est trop sec.
    solution: Versez bien tout le bouillon sur le riz. Doublez la quantité de bouillon la prochaine fois.

remplacer:
  - de: dashi
    vers: bouillon de volaille léger
    ratio: "1:1"
    effet: Moins iodé, mais toujours bon.
  - de: mirin
    vers: sucre en plus et un trait de vin blanc sec
    ratio: "2 c. à soupe pour 1 c. à café de sucre"
    effet: Goût proche, moins rond.

variantes:
  - nom: Au saké
    texte: Une cuillère de saké sur le poulet, 5 min avant la cuisson, l’attendrit et parfume le plat.

conseils:
  - Au Japon, l’œuf reste crémeux. Le poulet doit, lui, être cuit à cœur. Pour une femme enceinte, un jeune enfant ou une personne fragile, cuisez l’œuf jusqu’à ce qu’il soit entièrement pris.

sources:
  - titre: Oyakodon
    auteur: Chase Kojima, SBS Food (The Cook Up with Adam Liaw)
    url: https://www.sbs.com.au/food/the-cook-up-with-adam-liaw/recipe/oyakodon/g8rmx24zq
    niveau: B
    consulte_le: 2026-12-17
  - titre: Oyakodon (chicken and egg rice bowl)
    auteur: Namiko Hirasawa Chen, Just One Cookbook
    url: https://www.justonecookbook.com/recipes/oyakodon/
    niveau: C
    consulte_le: 2026-12-17
---

L’oyakodon est un donburi, un bol de riz garni, classique de la cuisine familiale japonaise. Son nom joue sur « parent et enfant » : le poulet et l’œuf réunis dans le même bol. On le prépare traditionnellement une portion à la fois, dans une petite poêle dédiée.

Les sources s’accordent sur le bouillon dashi, sauce soja, mirin et sucre, l’oignon, la cuisse de poulet et l’œuf à peine pris. Elles divergent sur l’œuf, versé en une fois ou en deux ; cette fiche retient les deux temps, qui donnent un œuf plus moelleux.
