---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: couscous-aux-legumes
langue: fr
titre: Couscous aux sept légumes
nom_origine:
  texte: كسكس بسبع خضار
  transcription: kuskus bi-sabʿ khuḍār
  langue: ar
region: afrique
origine: [Maroc]
type: plat
statut: brouillon
accroche: Une semoule légère cuite à la vapeur, de l’agneau fondant et sept légumes dans un bouillon doré.
portions: 8
preparation_min: 45
cuisson_min: 110
niveau: moyen
prix: 2
materiel: ["couscoussier, ou marmite et passoire", grand plat creux]
mots_cles: [couscous, Maroc, semoule, agneau, légumes, vendredi]

ingredients:
  - groupe: Le bouillon et la viande
    liste:
      - { id: agneau, nom: épaule d’agneau, detail: en gros morceaux, quantite: 1, unite: kg }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 4, unite: c_soupe }
      - { id: gingembre-moulu, lexique: gingembre, nom: gingembre moulu, quantite: 2, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 1, unite: c_cafe }
      - { id: safran, nom: safran, quantite: 1, unite: pincee }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1, unite: c_soupe, regle: a_gouter }
      - { id: coriandre, nom: coriandre et persil, detail: en bouquet, quantite: 20, unite: g }
      - { id: eau-bouillon, lexique: eau, nom: eau, quantite: 3, unite: l }
      - { id: pois-chiche, nom: pois chiches cuits, quantite: 240, unite: g }
  - groupe: Les légumes
    liste:
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en gros bâtons, quantite: 6, unite: piece, regle: entier_ou_moitie }
      - { id: navet, nom: navet, pluriel: navets, detail: en quartiers, quantite: 3, unite: piece }
      - { id: chou-blanc, nom: chou blanc, detail: en quartiers, quantite: 400, unite: g }
      - { id: courge, nom: courge ou potiron, detail: en gros morceaux, quantite: 500, unite: g }
      - { id: courgette, nom: courgette, pluriel: courgettes, detail: en tronçons, quantite: 4, unite: piece, regle: entier_ou_moitie }
  - groupe: La semoule
    liste:
      - { id: couscous, nom: semoule de couscous moyenne, quantite: 800, unite: g }
      - { id: huile-semoule, lexique: huile-d-olive, nom: huile d’olive, elision: true, quantite: 3, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 90, unite: cl }
      - { id: sel-semoule, lexique: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }

temps:
  - titre: Le bouillon
    duree_min: 55
    etapes:
      - texte: Faire revenir {agneau} avec {oignon}, {tomate}, {huile-d-olive}, {gingembre-moulu}, {curcuma}, {safran}, {poivre-noir} et {sel}, jusqu’à ce que la viande soit dorée et la sauce épaisse.
        duree_min: 15
      - texte: Couvrir avec {eau-bouillon}, ajouter {coriandre} et mijoter, jusqu’à ce que la viande commence à s’attendrir.
        duree_min: 40
  - titre: La semoule et les légumes
    duree_min: 75
    etapes:
      - texte: Partager {eau} en trois, puis frotter {couscous} avec {huile-semoule} et le premier tiers, jusqu’à ce que les grains se détachent.
        duree_min: 5
      - texte: Cuire la semoule à la vapeur au-dessus du bouillon, jusqu’à ce que la vapeur la traverse.
        duree_min: 15
      - texte: Verser dans le plat, ajouter {sel-semoule} et le deuxième tiers de l’eau, puis séparer les grains, jusqu’à ce qu’il n’y ait plus de paquets.
        duree_min: 5
      - texte: Plonger {carotte}, {navet} et {chou-blanc} dans le bouillon et remettre la semoule à la vapeur, jusqu’à ce que la vapeur la traverse.
        duree_min: 20
      - texte: Mouiller la semoule avec le dernier tiers de l’eau et séparer les grains, jusqu’à ce qu’elle soit souple.
        duree_min: 5
      - texte: Ajouter {courge}, {courgette} et {pois-chiche} au bouillon et finir la semoule à la vapeur, jusqu’à ce que les légumes soient tendres.
        duree_min: 20
  - titre: Le service
    duree_min: 5
    etapes:
      - texte: Mélanger la semoule avec {beurre}, dresser en dôme, puis poser la viande et les légumes, arrosés de bouillon.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, semoule et bouillon à part.
  - 2 mois au congélateur pour la viande et le bouillon.
  - Pour réchauffer, 10 min à feu doux pour le bouillon, et 5 min à la vapeur pour la semoule.

si_ca_rate:
  - probleme: La semoule fait des paquets.
    solution: Frottez-la entre les mains avec un peu d’huile, hors du feu, avant de la remettre à la vapeur.
  - probleme: La vapeur s’échappe sur les côtés.
    solution: Entourez la jointure d’un torchon humide roulé.

remplacer:
  - de: agneau
    vers: cuisses de poulet
    ratio: "1:1"
    effet: "Plus léger : ajoutez-les avec les carottes."
  - de: agneau
    vers: pois chiches, le double
    effet: Version sans viande, à mouiller avec un bouillon de légumes.
  - de: semoule moyenne
    vers: semoule précuite
    ratio: "1:1"
    effet: Prête en 5 min avec de l’eau bouillante, moins légère.

variantes:
  - nom: Tfaya
    texte: Servez avec des oignons confits au miel, aux raisins secs et à la cannelle.

conseils:
  - "Les sept légumes changent avec la saison : aubergine, patate douce, fèves ou gourde conviennent aussi."
  - Servez du bouillon à part, relevé de harissa pour ceux qui aiment.

sources:
  - titre: Moroccan Couscous with Seven Vegetables (Couscous Bidaoui)
    auteur: Christine Benlafquih, Taste of Maroc
    url: https://tasteofmaroc.com/?p=2042
    niveau: B
    consulte_le: 2026-12-25
  - titre: Seven-Vegetable Couscous
    auteur: Saveur
    url: https://www.saveur.com/article/Recipes/Seven-Vegetable-Couscous/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Les savoirs, savoir-faire et pratiques liés au couscous
    auteur: Unesco
    url: https://ich.unesco.org/en/RL/couscous-mediterranean-01602
    niveau: A
    consulte_le: 2026-12-25
---

L’Algérie, la Mauritanie, le Maroc et la Tunisie ont fait inscrire ensemble le couscous au patrimoine immatériel de l’Unesco, en 2020. Au Maroc, beaucoup de familles le partagent le vendredi midi.

Cette version aux sept légumes est celle de Casablanca. Les sources s’accordent sur trois passages à la vapeur, qui font toute la différence. Le chiffre sept porte chance, mais le nombre de légumes varie.
