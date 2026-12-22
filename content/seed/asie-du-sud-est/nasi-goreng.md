---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: nasi-goreng
langue: fr
titre: Nasi goreng
nom_origine:
  texte: nasi goreng
  langue: id
region: asie-du-sud-est
origine: [Indonésie]
type: plat
statut: brouillon
accroche: Le riz sauté indonésien, sucré-salé grâce au kecap manis, relevé de sambal et coiffé d’un œuf au plat.
portions: 4
preparation_min: 10
cuisson_min: 15
niveau: facile
prix: 1
materiel: [wok ou grande poêle, poêle pour les œufs, spatule]
mots_cles: [nasi goreng, riz sauté, Indonésie, kecap manis, sambal, restes]

ingredients:
  - groupe: Le riz
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: echalote, nom: échalote, pluriel: échalotes, elision: true, detail: émincées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: sambal-oelek, nom: sambal oelek, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: pate-de-crevettes, nom: pâte de crevettes, detail: terasi, quantite: 1, unite: c_cafe, facultatif: true }
      - { id: poulet, nom: blanc de poulet, detail: en fines lamelles, quantite: 200, unite: g }
      - { id: riz, nom: riz blanc cuit, detail: "de la veille, froid", quantite: 600, unite: g }
      - { id: kecap-manis, nom: kecap manis, detail: sauce soja sucrée, quantite: 3, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }
  - groupe: Pour servir
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: ciboule, nom: ciboule, pluriel: ciboules, detail: émincées, quantite: 2, unite: piece }

temps:
  - titre: Le riz
    duree_min: 10
    etapes:
      - texte: Égrainer {riz} avec les doigts, jusqu’à ce qu’il n’y ait plus de paquets.
        duree_min: 2
      - texte: Chauffer {huile-neutre} dans le wok à feu vif, puis y faire revenir {echalote}, {ail}, {sambal-oelek} et {pate-de-crevettes}, jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Ajouter {poulet} et sauter, jusqu’à ce que la viande soit blanche à cœur.
        duree_min: 3
      - texte: Ajouter le riz et {kecap-manis}, puis sauter sans arrêt, jusqu’à ce que le riz soit brûlant, brun brillant et légèrement caramélisé.
        duree_min: 3
      - texte: Goûter et ajouter {sel} si besoin.
  - titre: Les œufs
    duree_min: 4
    etapes:
      - texte: Cuire {oeuf} au plat dans une poêle huilée, jusqu’à ce que les blancs soient pris et dorés sur les bords.
        duree_min: 3
      - texte: Servir le riz coiffé d’un œuf et parsemé de {ciboule}.

conservation:
  - Mangez-le tout de suite. Les restes se refroidissent vite et se gardent 1 jour au réfrigérateur ; réchauffez-les jusqu’à ce qu’ils fument.

si_ca_rate:
  - probleme: Le riz est collant.
    solution: Il était trop frais. Utilisez du riz de la veille, ou étalez du riz chaud au réfrigérateur au moins 30 min.
  - probleme: Le riz brûle au lieu de caraméliser.
    solution: Le kecap manis sucré brûle vite. Baissez un peu le feu et remuez sans arrêt.

remplacer:
  - de: kecap manis
    vers: sauce soja et sucre roux
    ratio: "3 c. à soupe pour 2 c. à soupe de sauce soja et 1 de sucre"
    effet: Proche, moins sirupeux.
  - de: poulet
    vers: crevettes décortiquées
    ratio: "1:1"
    effet: Version classique de la mer, 2 min de cuisson suffisent.
  - de: sambal oelek
    vers: piment frais haché
    ratio: "2 c. à café pour 1 piment"
    effet: Le même piquant, moins vinaigré.

variantes:
  - nom: Végétarien
    texte: Sans poulet ni pâte de crevettes, avec des légumes sautés (chou, pois gourmands, pousses de soja).
  - nom: Garnitures
    texte: Concombre, tomate, échalotes frites, citron vert et krupuk (chips de crevettes).

conseils:
  - Les jaunes d’œuf coulants sont déconseillés aux femmes enceintes, jeunes enfants et personnes fragiles. Cuisez-les retournés pour eux.
  - Le riz cuit laissé tiède plusieurs heures peut rendre malade. Refroidissez-le vite et gardez-le au réfrigérateur jusqu’au lendemain.

sources:
  - titre: "Nasi goreng : Indonesian fried rice with shrimp"
    auteur: Chef Purnomo, James Beard Foundation
    url: https://www.jamesbeard.org/recipes/nasi-goreng-indonesian-fried-rice-shrimp
    niveau: A
    consulte_le: 2026-12-17
  - titre: Nasi goreng (Indonesian fried rice)
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/nasi-goreng-indonesian-fried-rice/
    niveau: C
    consulte_le: 2026-12-17
---

Le nasi goreng (« riz frit » en indonésien) est l’un des plats les plus connus d’Indonésie. Il se prépare avec du riz cuit la veille, bien froid.

Les sources s’accordent sur l’essentiel : riz froid, échalote, ail, piment, pâte de crevettes et kecap manis, la sauce soja sucrée qui lui donne sa couleur et son goût. Elles divergent sur la garniture, poulet ou crevettes, œuf au plat ou omelette en lanières ; cette fiche retient le poulet et l’œuf au plat.
