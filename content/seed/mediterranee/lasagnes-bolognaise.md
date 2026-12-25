---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: lasagnes-bolognaise
langue: fr
titre: Lasagnes à la bolognaise
nom_origine:
  texte: lasagne alla bolognese
  langue: it
region: mediterranee
origine: [Italie, Émilie-Romagne]
type: plat
statut: brouillon
accroche: Un ragù longuement mijoté, une béchamel à la muscade et du parmesan, en couches gratinées.
portions: 6
preparation_min: 40
cuisson_min: 150
niveau: moyen
prix: 2
materiel: [plat à gratin, cocotte avec couvercle, casserole, fouet]
mots_cles: [lasagnes, ragù, bolognaise, béchamel, four]

ingredients:
  - groupe: Le ragù
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 2, unite: c_soupe }
      - { id: pancetta, nom: pancetta, detail: hachée, quantite: 100, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en petits dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: celeri-branche, nom: branche de céleri, pluriel: branches de céleri, detail: en petits dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 500, unite: g }
      - { id: vin-rouge, nom: vin rouge, quantite: 15, unite: cl }
      - { id: tomate, nom: coulis de tomate (passata), quantite: 400, unite: g }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: La béchamel
    liste:
      - { id: beurre, nom: beurre, quantite: 80, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 80, unite: g }
      - { id: lait, nom: lait entier, quantite: 1, unite: l }
      - { id: muscade, nom: noix de muscade râpée, quantite: 2, unite: pincee }
  - groupe: Le montage
    liste:
      - { id: lasagnes, nom: feuilles de lasagnes sèches, quantite: 250, unite: g }
      - { id: parmesan, nom: parmesan râpé, quantite: 100, unite: g }

temps:
  - titre: Le ragù
    duree_min: 115
    etapes:
      - texte: Faire suer {oignon}, {carotte}, {celeri-branche} et {pancetta} avec {huile-d-olive}, jusqu’à ce que les légumes soient tendres.
        duree_min: 8
      - texte: Ajouter {boeuf-hache} à feu vif en l’émiettant, jusqu’à ce que la viande soit brune, sans rose.
        duree_min: 8
      - texte: Verser {vin-rouge}, jusqu’à ce que le vin soit évaporé.
        duree_min: 3
      - texte: Ajouter {tomate}, {concentre-de-tomate}, {sel} et {poivre-noir}, puis mijoter à feu très doux, jusqu’à ce que la sauce soit épaisse.
        duree_min: 90
        note: ajouter un peu d’eau si elle attache
  - titre: La béchamel
    duree_min: 15
    etapes:
      - texte: Faire fondre {beurre}, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange mousse, sans colorer.
        duree_min: 3
      - texte: Verser {lait} peu à peu en fouettant, ajouter {muscade}, puis cuire, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 10
  - titre: Le montage et la cuisson
    duree_min: 60
    etapes:
      - texte: Alterner béchamel, {lasagnes}, ragù et la moitié de {parmesan} dans le plat, en quatre ou cinq couches.
        duree_min: 10
        note: commencer et finir par la béchamel
      - texte: Parsemer du reste de parmesan et cuire au four à 180 °C, jusqu’à ce que le dessus soit doré et que les bords bouillonnent.
        duree_min: 40
      - texte: Laisser reposer avant de couper, jusqu’à ce que les couches se tiennent.
        duree_min: 10

conservation:
  - 3 jours au réfrigérateur, couvertes.
  - 3 mois au congélateur, en parts.
  - Pour réchauffer, 20 min au four à 160 °C, sous une feuille de papier cuisson.

si_ca_rate:
  - probleme: Les feuilles sont dures.
    solution: "Elles manquent de sauce : couvrez-les entièrement, bords compris, et faites une béchamel plus fluide."
  - probleme: Tout s’effondre à la coupe.
    solution: Laissez reposer 10 min de plus.

remplacer:
  - de: bœuf haché
    vers: moitié bœuf, moitié porc
    ratio: "1:1"
    effet: Plus moelleux, courant à Bologne.
  - de: bœuf haché et pancetta
    vers: lentilles brunes cuites
    ratio: "600 g pour 600 g"
    effet: Version sans viande, avec 30 min de mijotage. Le parmesan contient de la présure animale.

variantes:
  - nom: Lasagnes vertes
    texte: "La version officielle de Bologne : pâte fraîche aux œufs et aux épinards, au moins six couches."

conseils:
  - Le ragù est meilleur préparé la veille.

sources:
  - titre: Lasagne verdi alla bolognese
    auteur: Bologna Welcome
    url: https://www.bolognawelcome.com/it/altro/ricette-e-prodotti-tipici/lasagne-verdi-alla-bolognese
    niveau: A
    consulte_le: 2026-12-25
  - titre: Lasagne al forno, la ricetta classica alla bolognese
    auteur: Dissapore
    url: https://www.dissapore.com/ricette/lasagne-al-forno
    niveau: B
    consulte_le: 2026-12-25
---

Le plat vient de Bologne, en Émilie-Romagne. L’Académie italienne de la cuisine y a fait déposer une recette officielle en 2003, avec des pâtes vertes aux épinards.

Les sources s’accordent sur le ragù, la béchamel et le parmesan, sans mozzarella. Cette fiche prend des feuilles sèches et du bœuf seul, plus simples à trouver, et garde un long mijotage.
