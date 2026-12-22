---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: curry-vert
langue: fr
titre: Curry vert au poulet
nom_origine:
  texte: แกงเขียวหวานไก่
  transcription: kaeng khiao wan kai
  langue: th
region: asie-du-sud-est
origine: [Thaïlande]
type: plat
statut: brouillon
accroche: Un curry au lait de coco, vert et piquant, parfumé de combava et de basilic thaï, avec du poulet et des aubergines.
portions: 4
preparation_min: 15
cuisson_min: 25
niveau: facile
prix: 2
materiel: [wok ou sauteuse, cuillère en bois]
mots_cles: [curry vert, Thaïlande, lait de coco, poulet, piquant]

ingredients:
  - groupe: Le curry
    liste:
      - { id: lait-de-coco, nom: lait de coco, quantite: 40, unite: cl }
      - { id: pate-de-curry-vert, nom: pâte de curry vert, quantite: 3, unite: c_soupe, regle: a_gouter }
      - { id: poulet, nom: cuisses de poulet désossées, detail: en bouchées, quantite: 450, unite: g }
      - { id: bouillon, nom: bouillon de volaille, quantite: 25, unite: cl }
      - { id: sauce-poisson, nom: sauce poisson, detail: nuoc-mâm, quantite: 1.5, unite: c_soupe, regle: a_gouter }
      - { id: sucre, nom: sucre de palme ou sucre roux, quantite: 1.5, unite: c_soupe }
      - { id: combava, nom: feuille de combava, pluriel: feuilles de combava, detail: froissées, quantite: 5, unite: piece }
  - groupe: Les légumes et le basilic
    liste:
      - { id: aubergine, nom: aubergines thaïes ou aubergine, detail: en morceaux, quantite: 250, unite: g }
      - { id: poivron, nom: poivron rouge, pluriel: poivrons rouges, detail: en lanières, quantite: 0.25, unite: piece }
      - { id: basilic-thai, nom: basilic thaï, detail: feuilles, quantite: 20, unite: g }
  - groupe: Pour servir
    liste:
      - { id: riz, nom: riz jasmin, detail: cuit à part, quantite: 300, unite: g }

temps:
  - titre: Le curry
    duree_min: 25
    etapes:
      - texte: Porter à ébullition un tiers de {lait-de-coco} dans le wok, puis y ajouter {pate-de-curry-vert} et remuer à feu moyen, jusqu’à ce que l’huile de coco se sépare de la pâte et que ça embaume.
        duree_min: 4
      - texte: Ajouter {poulet}, {bouillon}, le reste du lait de coco, {sucre}, {sauce-poisson} et {combava}, jusqu’à ce que le curry frémisse.
        duree_min: 3
      - texte: Laisser mijoter à feu doux, jusqu’à ce que le poulet soit tendre et cuit à cœur.
        duree_min: 12
      - texte: Ajouter {aubergine} et cuire, jusqu’à ce qu’elle soit tendre mais encore entière.
        duree_min: 4
      - texte: Couper le feu, puis ajouter {poivron} et {basilic-thai}, jusqu’à ce que le basilic flétrisse. Goûter et ajuster la sauce poisson et le sucre. Servir avec {riz}.
        duree_min: 1

conservation:
  - 3 jours au réfrigérateur ; le goût s’arrondit le lendemain.
  - 2 mois au congélateur, sans les aubergines qui deviennent spongieuses.

si_ca_rate:
  - probleme: C’est trop piquant.
    solution: Ajoutez du lait de coco et un peu de sucre. La prochaine fois, mettez moins de pâte, la force varie beaucoup selon les marques.
  - probleme: C’est fade.
    solution: Ajoutez de la sauce poisson pour le sel et un peu de pâte de curry revenue dans une cuillère de lait de coco.
  - probleme: La sauce est trop liquide.
    solution: C’est normal, le curry vert thaï est une sauce fluide qui imbibe le riz.

remplacer:
  - de: aubergines thaïes
    vers: pousses de bambou ou courgette
    ratio: "1:1"
    effet: Plus facile à trouver ; la courgette cuit plus vite.
  - de: basilic thaï
    vers: basilic
    ratio: "1:1"
    effet: Moins anisé et moins poivré, mais bon.
  - de: sauce poisson
    vers: sauce soja claire
    ratio: "1:1"
    effet: Version sans poisson ; vérifiez aussi la pâte de curry, qui contient souvent de la pâte de crevettes.

variantes:
  - nom: Pâte maison
    texte: Piments verts, citronnelle, galanga, ail, échalote, zeste de combava, coriandre et pâte de crevettes, pilés au mortier. Plus long, beaucoup plus parfumé.
  - nom: Au bœuf ou aux crevettes
    texte: Les crevettes s’ajoutent à la fin, 3 min suffisent.

conseils:
  - Les pâtes de curry du commerce contiennent souvent de la pâte de crevettes (crustacés). Lisez l’étiquette en cas d’allergie.

sources:
  - titre: Thai green curry with chicken
    auteur: Chef Fern, Tasty
    url: https://www.tasty.co/recipe/thai-green-curry-with-chicken-by-chef-fern
    niveau: B
    consulte_le: 2026-12-17
  - titre: Authentic Thai green curry chicken
    auteur: Pailin Chongchitnant, Hot Thai Kitchen
    url: https://hot-thai-kitchen.com/green-curry-new-2
    niveau: C
    consulte_le: 2026-12-17
---

Le curry vert, kaeng khiao wan, est un des grands currys de la cuisine thaïe. Sa couleur vient des piments verts frais et des herbes de la pâte.

Les sources s’accordent sur la méthode : faire revenir la pâte dans le lait de coco jusqu’à ce que l’huile se sépare, puis cuire la viande, assaisonner à la sauce poisson et au sucre, et finir au basilic thaï et au combava. Elles divergent sur la pâte, maison ou du commerce ; cette fiche part d’une pâte du commerce et propose la pâte maison en variante.
