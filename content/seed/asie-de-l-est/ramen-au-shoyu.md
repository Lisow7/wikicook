---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: ramen-au-shoyu
langue: fr
titre: Ramen au shoyu
nom_origine:
  texte: 醤油ラーメン
  transcription: shōyu rāmen
  langue: ja
region: asie-de-l-est
origine: [Japon]
type: plat
statut: brouillon
accroche: Des nouilles dans un bouillon clair à la sauce soja, avec du porc fondant et un œuf mollet.
portions: 4
preparation_min: 30
cuisson_min: 90
niveau: moyen
prix: 2
materiel: [cocotte avec couvercle, grande casserole, casserole, quatre grands bols]
mots_cles: [ramen, shoyu, nouilles, Japon, bouillon, porc, soupe]

ingredients:
  - groupe: Le porc
    liste:
      - { id: porc, nom: poitrine ou échine de porc, detail: en un seul morceau, quantite: 500, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: sauce-soja, nom: sauce soja, quantite: 12, unite: cl }
      - { id: mirin, nom: mirin, quantite: 6, unite: cl }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 40, unite: cl }
      - { id: gingembre, nom: gingembre frais, detail: en tranches, quantite: 20, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
  - groupe: Le bouillon
    liste:
      - { id: bouillon, nom: bouillon de volaille peu salé, quantite: 1, unite: l }
      - { id: dashi, nom: dashi, quantite: 60, unite: cl }
      - { id: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 1, unite: c_soupe }
  - groupe: Les bols
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 4, unite: piece }
      - { id: nouilles-ramen, nom: nouilles à ramen fraîches, quantite: 500, unite: g }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: finement émincées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: nori, nom: feuille de nori, pluriel: feuilles de nori, detail: coupées en deux, quantite: 2, unite: piece }

temps:
  - titre: Le porc
    duree_min: 85
    etapes:
      - texte: Dorer {porc} dans {huile-neutre}, jusqu’à ce que toutes les faces soient brunes.
        duree_min: 8
      - texte: Ajouter {sauce-soja}, {mirin}, {sucre}, {eau}, {gingembre} et {ail}, puis porter à ébullition.
        duree_min: 2
      - texte: Couvrir et mijoter à feu doux en retournant deux fois, jusqu’à ce qu’une baguette traverse la viande sans effort.
        duree_min: 70
      - texte: Laisser tiédir, couper en tranches fines et filtrer le jus.
        duree_min: 5
  - titre: Les œufs et le bouillon
    duree_min: 15
    etapes:
      - texte: Cuire {oeuf} dans l’eau bouillante, puis plonger dans l’eau froide, jusqu’à ce qu’on puisse les écaler.
        duree_min: 7
      - texte: Chauffer {bouillon} et {dashi} avec {huile-de-sesame}, jusqu’à ce que la surface fume.
        duree_min: 5
      - texte: Ajouter le jus du porc cuillère par cuillère, jusqu’à ce que le bouillon soit bien salé.
        duree_min: 1
  - titre: Le montage
    duree_min: 8
    etapes:
      - texte: Cuire {nouilles-ramen} dans une grande casserole d’eau bouillante, jusqu’à ce qu’elles soient tendres et encore élastiques.
        duree_min: 3
        note: puis bien égoutter
      - texte: Répartir les nouilles et le bouillon dans les bols, puis poser le porc, l’œuf coupé en deux, {ciboule} et {nori}.
        duree_min: 4

conservation:
  - 3 jours au réfrigérateur, le bouillon, le porc et les nouilles à part.
  - 2 mois au congélateur pour le bouillon et le porc.
  - Pour réchauffer, portez le bouillon à ébullition et cuisez des nouilles fraîches.

si_ca_rate:
  - probleme: Le bouillon est fade.
    solution: "C’est le jus du porc qui l’assaisonne : ajoutez-en encore, une cuillère à la fois."
  - probleme: Les nouilles sont molles.
    solution: Cuisez-les en dernier, quand les bols et les garnitures attendent déjà.

remplacer:
  - de: porc
    vers: hauts de cuisse de poulet
    ratio: "1:1"
    effet: "Plus léger : 30 min de cuisson suffisent."
  - de: nouilles à ramen
    vers: spaghettis fins et 1 c. à café de bicarbonate dans l’eau
    ratio: "500 g pour 400 g"
    effet: Étonnamment élastiques.
  - de: dashi
    vers: bouillon de volaille
    ratio: "1:1"
    effet: Sans poisson, moins profond.

variantes:
  - nom: Au miso
    texte: Délayez 4 c. à soupe de miso dans le bouillon, hors du feu, à la place du jus du porc.

conseils:
  - "Avec des œufs mollets, ce plat ne convient pas aux femmes enceintes ni aux personnes fragiles : cuisez alors les œufs 10 min."
  - "Préparez le porc et les œufs la veille : laissez les œufs tremper dans le jus froid, ils se colorent."

sources:
  - titre: Home made ramen soup
    auteur: Yumiko, RecipeTin Japan
    url: https://japan.recipetineats.com/home-made-ramen-soup-recipe/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Spicy Shoyu Ramen
    auteur: Namiko Hirasawa Chen, Just One Cookbook
    url: https://www.justonecookbook.com/spicy-shoyu-ramen
    niveau: B
    consulte_le: 2026-12-25
  - titre: Shoyu Ramen Recipe
    auteur: MasterClass
    url: https://www.masterclass.com/articles/shoyu-ramen-recipe
    niveau: B
    consulte_le: 2026-12-25
---

« Shoyu » veut dire sauce soja : c’est l’un des grands styles de ramen, avec le shio (sel), le miso et le tonkotsu (os de porc).

Les sources s’accordent sur un bouillon qui mêle volaille et dashi, et sur un assaisonnement de sauce soja et de mirin versé à part. L’une fait mijoter des os pendant 2 h ; cette fiche part d’un bouillon prêt et l’enrichit du jus du porc.
