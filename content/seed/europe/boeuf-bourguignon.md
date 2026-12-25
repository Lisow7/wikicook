---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: boeuf-bourguignon
langue: fr
titre: Bœuf bourguignon
region: europe
origine: [France, Bourgogne]
type: plat
statut: brouillon
accroche: Du bœuf fondant mijoté au vin rouge, avec des lardons, des champignons et des petits oignons glacés.
portions: 6
preparation_min: 30
cuisson_min: 150
niveau: moyen
prix: 3
materiel: [cocotte avec couvercle, grande poêle, écumoire]
mots_cles: [bœuf bourguignon, Bourgogne, vin rouge, ragoût, bœuf]

ingredients:
  - groupe: La viande
    liste:
      - { id: boeuf, nom: bœuf à braiser, detail: "paleron ou gîte, en cubes de 5 cm", quantite: 1.2, unite: kg }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincé, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en rondelles, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: farine-de-ble, nom: farine de blé, quantite: 30, unite: g }
      - { id: vin-rouge, nom: vin rouge, detail: un bourgogne ou un vin fruité, quantite: 75, unite: cl }
      - { id: bouillon, nom: fond de veau ou bouillon de bœuf, quantite: 30, unite: cl }
      - { id: bouquet-garni, nom: bouquet garni, pluriel: bouquets garnis, quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: La garniture
    liste:
      - { id: lardons, nom: lardons fumés, quantite: 150, unite: g }
      - { id: oignon-grelot, lexique: oignon, nom: petit oignon grelot, pluriel: petits oignons grelots, detail: épluchés, quantite: 18, unite: piece }
      - { id: champignon-de-paris, nom: champignons de Paris, detail: en quartiers, quantite: 300, unite: g }
      - { id: beurre, nom: beurre, quantite: 30, unite: g }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }

temps:
  - titre: Le mijotage
    duree_min: 145
    etapes:
      - texte: Dorer {boeuf} dans la cocotte avec {huile-neutre}, en plusieurs fois, jusqu’à ce que chaque face soit bien brune.
        duree_min: 12
        note: puis réserver la viande
      - texte: Faire suer {oignon} et {carotte} dans la même cocotte, jusqu’à ce que l’oignon soit translucide.
        duree_min: 6
      - texte: Remettre la viande, poudrer avec {farine-de-ble} et remuer, jusqu’à ce que la farine blondisse.
        duree_min: 2
      - texte: Verser {vin-rouge} en grattant le fond, jusqu’à ce que le vin frémisse.
        duree_min: 5
      - texte: Ajouter {bouillon}, {ail}, {bouquet-garni}, {sel} et {poivre-noir}, puis couvrir et cuire au four à 180 °C, jusqu’à ce que la viande se défasse à la fourchette.
        duree_min: 120
        note: ou à feu très doux
  - titre: La garniture
    duree_min: 25
    etapes:
      - texte: Cuire {oignon-grelot} à couvert avec la moitié de {beurre}, {sucre} et un fond d’eau, jusqu’à ce que les oignons soient tendres et brillants.
        duree_min: 15
      - texte: Dorer {lardons} dans une poêle, jusqu’à ce que les bords soient dorés.
        duree_min: 5
      - texte: Ajouter {champignon-de-paris} et le reste du beurre à feu vif, jusqu’à ce que l’eau des champignons soit évaporée.
        duree_min: 6
      - texte: Retirer le bouquet garni, ajouter la garniture à la viande et réchauffer, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, souvent meilleur le lendemain.
  - 3 mois au congélateur, sans les champignons.

si_ca_rate:
  - probleme: La viande est dure.
    solution: "Elle n’a pas assez cuit : prolongez de 30 min à feu très doux."
  - probleme: La sauce est trop liquide.
    solution: Retirez la viande et laissez réduire à découvert.
  - probleme: La sauce est acide.
    solution: Ajoutez une pincée de sucre ou un carré de chocolat noir.

remplacer:
  - de: vin rouge
    vers: bouillon et 2 c. à soupe de vinaigre balsamique
    ratio: "75 cl pour 70 cl"
    effet: Version sans vin, plus douce.
  - de: bœuf à braiser
    vers: joue de bœuf
    ratio: "1:1"
    effet: Encore plus fondante, avec 1 h de cuisson en plus.

variantes:
  - nom: Avec marinade
    texte: Laissez la viande une nuit au réfrigérateur dans le vin, avec les légumes et le bouquet garni. Égouttez-la bien avant de la dorer.

conseils:
  - "Dorez peu de viande à la fois : trop serrée, elle rend de l’eau et ne colore pas."
  - À servir avec des pommes de terre vapeur, une purée ou des pâtes fraîches.

sources:
  - titre: Bœuf bourguignon
    auteur: Le Cordon Bleu
    url: https://www.cordonbleu.edu/news/boeuf-bourguignon/fr
    niveau: A
    consulte_le: 2026-12-25
  - titre: Bœuf bourguignon
    auteur: Chef Philippe, Meilleur du Chef
    url: https://www.meilleurduchef.com/fr/recette/boeuf-bourguignon.html
    niveau: B
    consulte_le: 2026-12-25
---

Plat paysan de Bourgogne, il réunit les deux produits de la région : le bœuf charolais et le vin rouge. « À la bourguignonne » désigne encore une sauce au vin rouge avec oignons, champignons et lardons.

Les sources s’accordent sur la viande dorée, le vin, le fond de veau et la garniture cuite à part. L’une fait mariner la viande 24 h, l’autre non ; cette fiche s’en passe et garde la marinade en variante.
