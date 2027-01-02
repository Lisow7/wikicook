---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: thieboudienne
langue: fr
titre: Thiéboudienne
nom_origine:
  texte: Ceebu jën
  langue: wo
region: afrique
origine: [Sénégal, Saint-Louis]
type: plat
statut: brouillon
accroche: "Le riz au poisson du Sénégal : un poisson farci d’herbes, des légumes et un riz rouge à la tomate."
portions: 6
preparation_min: 45
cuisson_min: 100
niveau: moyen
prix: 2
materiel: [grande marmite, mixeur, écumoire]
mots_cles: [thiéboudienne, thieb, Sénégal, riz, poisson, tomate]

ingredients:
  - groupe: Le poisson et sa farce
    liste:
      - { id: poisson-blanc, nom: mérou ou daurade en darnes, quantite: 1, unite: kg }
      - { id: persil-plat, nom: persil plat, quantite: 40, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: piment-en-poudre, lexique: piment-rouge-seche, nom: piment sec en flocons, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: Le bouillon
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 10, unite: cl }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 200, unite: g }
      - { id: eau, nom: eau, quantite: 2, unite: l }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 3, unite: c_soupe }
      - { id: tamarin, nom: pâte de tamarin, quantite: 1, unite: c_soupe }
      - { id: piment-antillais, nom: piment antillais, pluriel: piments antillais, detail: entier, quantite: 1, unite: piece, regle: a_gouter }
  - groupe: Les légumes
    liste:
      - { id: manioc, nom: manioc, detail: en gros morceaux, quantite: 300, unite: g }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en gros tronçons, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: chou-blanc, nom: chou blanc, detail: en quartiers, quantite: 400, unite: g }
      - { id: aubergine, nom: aubergine, pluriel: aubergines, detail: en quartiers, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: patate-douce, nom: patate douce, pluriel: patates douces, detail: en gros morceaux, quantite: 1, unite: piece }
  - groupe: Le riz
    liste:
      - { id: riz, nom: riz cassé ou jasmin, quantite: 500, unite: g }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, detail: en quartiers, quantite: 2, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: Le poisson
    duree_min: 15
    etapes:
      - texte: Mixer {persil-plat}, {ail}, {ciboule}, {piment-en-poudre} et {sel}, jusqu’à obtenir une pâte verte.
        duree_min: 5
        note: c’est le « rof »
      - texte: Entailler {poisson-blanc} et remplir les fentes de farce.
        duree_min: 5
  - titre: Le bouillon et les légumes
    duree_min: 80
    etapes:
      - texte: Faire revenir {oignon} dans {huile-neutre}, jusqu’à ce que l’oignon soit doré.
        duree_min: 8
      - texte: Ajouter {concentre-de-tomate} et remuer, jusqu’à ce que la tomate fonce et que l’huile remonte.
        duree_min: 10
      - texte: Verser {eau}, {sauce-poisson} et {piment-antillais}, puis mijoter, jusqu’à ce que le bouillon soit rouge et parfumé.
        duree_min: 15
      - texte: Pocher le poisson dans le bouillon, jusqu’à ce que la chair s’effeuille.
        duree_min: 12
        note: puis garder au chaud
      - texte: Ajouter {manioc}, {carotte} et {chou-blanc}, jusqu’à ce que la pointe d’un couteau entre à moitié.
        duree_min: 15
      - texte: Ajouter {aubergine}, {patate-douce} et {tamarin}, jusqu’à ce que tous les légumes soient tendres.
        duree_min: 20
        note: puis les sortir à l’écumoire
  - titre: Le riz
    duree_min: 30
    etapes:
      - texte: Rincer {riz}, jusqu’à ce que l’eau soit presque claire.
        duree_min: 3
      - texte: Cuire le riz à feu doux et à couvert dans 15 cl de bouillon par personne, jusqu’à ce que tout soit absorbé.
        duree_min: 20
      - texte: Laisser à feu doux sans remuer, jusqu’à ce qu’une croûte se forme au fond.
        duree_min: 5
      - texte: Servir le riz sur un grand plat, couvert de poisson et de légumes, avec {citron-vert}.
        duree_min: 2

conservation:
  - 1 jour au réfrigérateur, refroidi en moins d’une heure.
  - Pour réchauffer, 10 min à couvert avec un peu de bouillon, bien chaud à cœur.

si_ca_rate:
  - probleme: Le goût est acide.
    solution: "Le concentré n’a pas assez cuit : laissez-le brunir dans l’huile avant de verser l’eau."
  - probleme: Le riz est pâteux.
    solution: Il y avait trop de bouillon. Mesurez-le, et prenez du riz cassé ou jasmin bien rincé.

remplacer:
  - de: guedj (poisson séché)
    vers: sauce poisson
    effet: Le goût fermenté sans la recherche. C’est le choix de cette fiche.
  - de: manioc
    vers: pommes de terre à chair ferme
    ratio: "1:1"
    effet: "Moins denses : ajoutez-les avec l’aubergine."
  - de: mérou
    vers: cabillaud ou lieu en darnes
    ratio: "1:1"
    effet: "Plus fragile : 8 min de cuisson suffisent."

variantes:
  - nom: Thieb blanc
    texte: Sans concentré de tomate, plus léger, courant à Saint-Louis.
  - nom: Ceebu yapp
    texte: Le même riz, avec de l’agneau ou du bœuf à la place du poisson.

conseils:
  - "Laissez le piment entier : il parfume sans brûler. Écrasez-le dans l’assiette si vous l’aimez fort."
  - La croûte du fond, le « xooñ », se partage à part.

sources:
  - titre: Le ceebu jën, art culinaire du Sénégal
    auteur: Unesco
    url: https://ich.unesco.org/fr/RL/le-ceebu-jen-art-culinaire-au-senegal-01748
    niveau: A
    consulte_le: 2026-12-25
  - titre: Thiebou jenn
    auteur: Pierre Thiam, Yolélé
    url: https://yolele.com/blogs/recipes/thiebou-jenn
    niveau: A
    consulte_le: 2026-12-25
  - titre: Senegalese Fish and Rice (Thiéboudienne)
    auteur: Saveur
    url: https://www.saveur.com/article/Recipes/Senegal-Fish-Rice/
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Thiéboudienne : le plat qui raconte le Sénégal"
    auteur: Lepetitjournal Dakar
    url: https://lepetitjournal.com/dakar/thieboudienne-le-plat-qui-raconte-le-senegal-458041
    niveau: B
    consulte_le: 2026-12-25
---

« Ceebu jën » veut dire « riz au poisson » en wolof. Le plat vient des pêcheurs de l’île de Saint-Louis, et la tradition l’attribue à la cuisinière Penda Mbaye, au XIXe siècle. L’Unesco l’a inscrit au patrimoine immatériel en 2021.

Les sources s’accordent sur le poisson farci, la tomate longuement cuite dans l’huile et le riz cuit dans le bouillon. Le poisson séché (guedj) et le mollusque fermenté (yeet) sont remplacés ici par de la sauce poisson, comme le propose le chef Pierre Thiam.
