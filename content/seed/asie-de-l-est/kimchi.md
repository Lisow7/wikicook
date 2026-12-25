---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: kimchi
langue: fr
titre: Kimchi de chou chinois
nom_origine:
  texte: 배추김치
  transcription: baechu-gimchi
  langue: ko
region: asie-de-l-est
origine: [Corée]
type: accompagnement
statut: brouillon
accroche: Du chou croquant, pimenté et acidulé, qui fermente deux jours puis se garde des semaines.
portions: 12
preparation_min: 60
cuisson_min: 5
niveau: moyen
prix: 2
materiel: [très grand saladier, petite casserole, mixeur, grand bocal ou boîte hermétique, gants]
mots_cles: [kimchi, Corée, chou chinois, fermentation, piment, condiment, accompagnement]

ingredients:
  - groupe: Le chou
    liste:
      - { id: chou-chinois, nom: chou chinois, quantite: 2, unite: kg }
      - { id: sel, nom: gros sel de mer, quantite: 120, unite: g, regle: a_gouter }
  - groupe: La pâte de piment
    liste:
      - { id: eau, nom: eau, quantite: 20, unite: cl }
      - { id: farine-de-riz, lexique: riz, nom: farine de riz gluant, quantite: 1, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 8, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, quantite: 15, unite: g }
      - { id: poire, nom: poire, pluriel: poires, quantite: 0.5, unite: piece }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 5, unite: c_soupe }
      - { id: gochugaru, nom: gochugaru (piment coréen en flocons), quantite: 60, unite: g }
  - groupe: Les légumes
    liste:
      - { id: radis-blanc, nom: radis blanc (daikon), detail: en allumettes, quantite: 300, unite: g }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: en tronçons, quantite: 5, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: Le salage
    duree_min: 150
    etapes:
      - texte: Couper {chou-chinois} en quatre dans la longueur, puis en morceaux de 4 cm.
        duree_min: 10
      - texte: Mélanger avec {sel} et un verre d’eau en retournant toutes les 30 min, jusqu’à ce que les côtes plient sans casser.
        duree_min: 120
      - texte: Rincer trois fois et égoutter, jusqu’à ce que l’eau ne coule plus.
        duree_min: 15
  - titre: La pâte de piment
    duree_min: 15
    etapes:
      - texte: Chauffer {eau} et {farine-de-riz} en remuant, jusqu’à ce que le mélange ressemble à une colle claire.
        duree_min: 4
        note: puis laisser refroidir
      - texte: Mixer avec {ail}, {gingembre}, {poire} et {sauce-poisson}, puis ajouter {gochugaru}.
        duree_min: 3
  - titre: Le mélange
    duree_min: 15
    etapes:
      - texte: Mélanger le chou, {radis-blanc}, {ciboule} et la pâte avec des gants, jusqu’à ce que tout soit rouge.
        duree_min: 8
      - texte: Tasser dans le bocal en laissant 4 cm vides, jusqu’à ce que le jus couvre le chou.
        duree_min: 5
  - titre: La fermentation, premier jour
    duree_min: 1440
    etapes:
      - texte: Laisser à température ambiante, le bocal posé sur une assiette, jusqu’à ce que les premières bulles montent.
        duree_min: 1440
        note: une journée
  - titre: La fermentation, deuxième jour
    duree_min: 1440
    etapes:
      - texte: Tasser le chou sous son jus et laisser encore, jusqu’à ce que l’odeur soit acide.
        duree_min: 1440
        note: puis au réfrigérateur

conservation:
  - "2 mois au réfrigérateur : il devient plus acide avec le temps."
  - Très acide, il est parfait cuit, dans un riz sauté ou une soupe.

si_ca_rate:
  - probleme: Il est trop salé.
    solution: Ajoutez du radis blanc cru et attendez deux jours.
  - probleme: Rien ne bouillonne.
    solution: "Il fait froid : laissez un jour de plus hors du réfrigérateur."

remplacer:
  - de: sauce poisson
    vers: sauce soja et une feuille de kombu
    ratio: "5 c. à soupe pour 4 c. à soupe"
    effet: Version végane. Contient du soja, et souvent du blé.
  - de: gochugaru
    vers: paprika doux et une pincée de Cayenne
    ratio: "1:1"
    effet: Moins fruité, plus doux.
  - de: poire
    vers: pomme
    ratio: "1:1"
    effet: Un peu plus acide.

variantes:
  - nom: Baek-kimchi
    texte: "Sans piment, avec de la poire et du jujube : blanc et doux, bien pour les enfants."
  - nom: Au saeujeot
    texte: Ajoutez 2 c. à soupe de crevettes salées, à la coréenne. Contient des crustacés.

conseils:
  - "Prenez toujours une cuillère propre. Une moisissure en surface : jetez tout."
  - "Ouvrez le bocal au-dessus de l’évier : le gaz peut faire déborder le jus."

sources:
  - titre: Baechu Kimchi (Napa Cabbage Kimchi)
    auteur: Hyosun, Korean Bapsang
    url: https://www.koreanbapsang.com/baechu-kimchi-napa-cabbage-kimchi/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Classic Pogi Kimchi
    auteur: Soo Kim, CBC Life
    url: https://amp.cbc.ca/life/food/classic-pogi-kimchi-whole-napa-cabbage-kimchi-1.5917267
    niveau: B
    consulte_le: 2026-12-25
  - titre: Kimjang, making and sharing kimchi in the Republic of Korea
    auteur: Unesco
    url: https://ich.unesco.org/en/RL/kimjang-making-and-sharing-kimchi-in-the-republic-of-korea-00881
    niveau: A
    consulte_le: 2026-12-25
---

À la fin de l’automne, familles et voisins préparent ensemble le kimchi de l’hiver : c’est le kimjang, inscrit par l’Unesco au patrimoine immatériel en 2013.

Les sources s’accordent sur le salage, trois rinçages, la bouillie de riz et un ou deux jours hors du réfrigérateur. Elles gardent le chou en quartiers et ajoutent des crevettes salées ; cette fiche le coupe en morceaux, plus simple et plus rapide.
