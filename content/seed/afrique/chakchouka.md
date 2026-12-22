---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: chakchouka
langue: fr
titre: Chakchouka
nom_origine:
  texte: شكشوكة
  transcription: shakshūka
  langue: ar
region: afrique
origine: [Maghreb, Tunisie]
type: plat
statut: brouillon
accroche: Des œufs pochés dans une compotée de poivrons et de tomates au cumin, à saucer avec du pain.
portions: 4
preparation_min: 15
cuisson_min: 35
niveau: facile
prix: 1
materiel: [grande poêle ou sauteuse avec couvercle, cuillère en bois]
mots_cles: [chakchouka, shakshuka, tchoutchouka, œufs, poivrons, Maghreb, végétarien]

ingredients:
  - groupe: La compotée
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 3, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en lanières, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: poivron, nom: poivron, pluriel: poivrons, detail: "rouges et verts, en lanières", quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: cumin, nom: cumin en poudre, quantite: 0.5, unite: c_cafe }
      - { id: paprika, nom: paprika doux, quantite: 1, unite: c_cafe }
      - { id: piment-de-cayenne, nom: piment de Cayenne, quantite: 1, unite: pincee, regle: a_gouter, facultatif: true }
      - { id: tomate, nom: tomates concassées en boîte, quantite: 800, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Les œufs
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, quantite: 6, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 3, unite: c_soupe }

temps:
  - titre: La compotée
    duree_min: 30
    etapes:
      - texte: Chauffer {huile-d-olive} dans la poêle, puis y faire suer {oignon}, jusqu’à ce qu’il soit translucide.
        duree_min: 4
      - texte: Ajouter {poivron} et cuire à feu vif en remuant souvent, jusqu’à ce qu’ils ramollissent et dorent par endroits.
        duree_min: 10
      - texte: Ajouter {ail}, {cumin}, {paprika} et {piment-de-cayenne}, jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Verser {tomate}, saler avec {sel} et poivrer avec {poivre-noir}, puis laisser mijoter, jusqu’à ce que la sauce soit épaisse et les poivrons fondants.
        duree_min: 15
  - titre: Les œufs
    duree_min: 8
    etapes:
      - texte: Creuser des petits puits dans la sauce et y casser {oeuf}, un par puits.
        duree_min: 1
      - texte: Couvrir et cuire à feu doux, jusqu’à ce que les blancs soient pris et les jaunes encore coulants.
        duree_min: 6
        note: 2 à 3 min de plus pour des jaunes cuits
      - texte: Parsemer de {coriandre} et servir aussitôt dans la poêle, avec du pain.

conservation:
  - La compotée sans les œufs se garde 3 jours au réfrigérateur et 3 mois au congélateur.
  - Une fois les œufs cuits, mangez-la tout de suite.

si_ca_rate:
  - probleme: Les blancs ne prennent pas alors que les jaunes cuisent.
    solution: Couvrez bien la poêle, ou piquez délicatement les blancs avec une fourchette pour les étaler.
  - probleme: La sauce est trop liquide.
    solution: Laissez-la réduire à découvert avant d’ajouter les œufs.

remplacer:
  - de: tomates concassées en boîte
    vers: tomates fraîches pelées
    ratio: "1:1"
    effet: En été, plus de goût. Comptez 5 min de cuisson en plus.
  - de: œufs
    vers: rien
    effet: Une compotée de légumes végane, qui se sert en accompagnement.

variantes:
  - nom: Poivrons grillés
    texte: Faites griller les poivrons au four avant de les peler et de les couper. Plus long, mais plus fondant et fumé.
  - nom: Garnie
    texte: Avec de la merguez, du poulet ou de l’aubergine, selon les familles et les pays.
  - nom: Au ras el hanout
    texte: Une demi-cuillère de ras el hanout avec le cumin donne une saveur plus chaude.

conseils:
  - Des jaunes coulants sont déconseillés aux femmes enceintes, aux jeunes enfants et aux personnes fragiles. Pour elles, cuisez jusqu’à ce que les jaunes soient pris.

sources:
  - titre: "On préfère manger à la cantine : chakchouka"
    auteur: Ville de Paris
    url: https://www.paris.fr/pages/on-prefere-manger-a-la-cantine-chakchouka-34293
    niveau: A
    consulte_le: 2026-12-17
  - titre: Recette de la chakchouka
    auteur: La rédaction du Routard
    url: https://www.routard.com/contenu-dossier/cid139344-recette-de-la-chakchouka.html
    niveau: B
    consulte_le: 2026-12-17
---

La chakchouka (ou tchoutchouka, selon les pays) est née au Maghreb : le Maroc, l’Algérie et la Tunisie la revendiquent. C’est une compotée parfumée de poivrons et de tomates, proche d’une ratatouille, que l’on mange souvent avec des œufs pochés directement dans la sauce.

Les sources s’accordent sur les poivrons, la tomate, l’ail, le cumin et le paprika. Elles divergent sur les poivrons, grillés au four ou cuits à la poêle, et sur les œufs, au cœur de l’une et absents de l’autre ; cette fiche retient la poêle, plus rapide, et les œufs pochés.
