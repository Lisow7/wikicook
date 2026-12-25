---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: ghormeh-sabzi
langue: fr
titre: Ghormeh sabzi
nom_origine:
  texte: قورمه‌سبزی
  transcription: qormeh sabzi
  langue: fa
region: moyen-orient
origine: [Iran]
type: plat
statut: brouillon
accroche: Un ragoût vert sombre d’agneau, d’herbes et de haricots rouges, relevé de citron noir.
portions: 6
preparation_min: 35
cuisson_min: 150
niveau: moyen
prix: 2
materiel: [cocotte avec couvercle, grande poêle, couteau bien aiguisé ou robot]
mots_cles: [ghormeh sabzi, Iran, cuisine persane, ragoût, agneau, herbes, haricots rouges]

ingredients:
  - groupe: La viande
    liste:
      - { id: agneau, nom: épaule d’agneau, detail: en gros dés, quantite: 800, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau, quantite: 1, unite: l }
      - { id: citron-noir, nom: citron noir séché, pluriel: citrons noirs séchés, detail: percés au couteau, quantite: 4, unite: piece }
      - { id: haricots-rouges, nom: haricots rouges cuits, quantite: 400, unite: g }
  - groupe: Les herbes
    liste:
      - { id: persil-plat, nom: persil plat, quantite: 200, unite: g }
      - { id: coriandre, nom: coriandre fraîche, quantite: 100, unite: g }
      - { id: ciboule, nom: vert de ciboule, pluriel: verts de ciboules, quantite: 6, unite: piece, regle: entier_ou_moitie }
      - { id: fenugrec, nom: feuilles de fenugrec séchées, quantite: 2, unite: c_soupe }
      - { id: huile-herbes, lexique: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
  - groupe: La fin
    liste:
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 1, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La viande
    duree_min: 55
    etapes:
      - texte: Dorer {agneau} et {oignon} dans {huile-neutre}, jusqu’à ce que la viande soit brune.
        duree_min: 12
      - texte: Ajouter {curcuma}, {sel} et {poivre-noir}, jusqu’à ce que le curcuma embaume.
        duree_min: 1
      - texte: Verser {eau}, couvrir et mijoter, jusqu’à ce que la viande commence à s’attendrir.
        duree_min: 40
  - titre: Les herbes
    duree_min: 30
    etapes:
      - texte: Hacher finement {persil-plat}, {coriandre} et {ciboule}, bien essorés.
        duree_min: 10
      - texte: Frire les herbes et {fenugrec} dans {huile-herbes} en remuant, jusqu’à ce que tout soit vert très sombre.
        duree_min: 20
  - titre: Le mijotage
    duree_min: 95
    etapes:
      - texte: Ajouter les herbes, {citron-noir} et {haricots-rouges}, puis mijoter à feu doux, jusqu’à ce que l’huile remonte et que l’agneau se défasse.
        duree_min: 90
      - texte: Ajouter le jus de {citron-vert} et goûter.
        duree_min: 2

conservation:
  - "3 jours au réfrigérateur : il est meilleur le lendemain."
  - 3 mois au congélateur.
  - Pour réchauffer, 10 min à feu doux avec un peu d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: Le ragoût est amer.
    solution: "Trop de fenugrec, ou un citron noir éclaté : retirez-le et ajoutez une pincée de sucre."
  - probleme: La sauce est claire et fade.
    solution: "Les herbes n’ont pas assez frit : c’est leur couleur sombre qui donne le goût."

remplacer:
  - de: agneau
    vers: bœuf à mijoter
    ratio: "1:1"
    effet: 30 min de plus.
  - de: agneau
    vers: champignons et le double de haricots
    ratio: "1:1"
    effet: "Version sans viande : 45 min suffisent."
  - de: herbes fraîches
    vers: mélange iranien d’herbes séchées
    ratio: "300 g pour 60 g"
    effet: À tremper 15 min. Plus rapide, moins frais.

variantes:
  - nom: Au poulet
    texte: "Des cuisses : 1 h de mijotage en tout."

conseils:
  - Servez avec un riz basmati bien détaché.
  - "Si vous partez de haricots secs, faites-les bouillir fort 10 min : mal cuits, ils sont toxiques."

sources:
  - titre: Fresh Herb Khoresh (Khoresh-e qormeh sabzi)
    auteur: Najmieh Batmanglij, Asia Society
    url: https://asiasociety.org/node/264
    niveau: A
    consulte_le: 2026-12-25
  - titre: Ghormeh Sabzi
    auteur: Mersedeh Prewer, The Mediterranean Dish
    url: https://www.themediterraneandish.com/ghormeh-sabzi/
    niveau: B
    consulte_le: 2026-12-25
---

« Ghormeh » veut dire ragoût et « sabzi » herbes. C’est l’un des plats les plus aimés d’Iran, surnommé le roi des ragoûts.

Les sources s’accordent sur le persil, la coriandre, le fenugrec et les herbes frites 20 min. Najmieh Batmanglij part de haricots secs et mijote 3 h ; l’autre prend des haricots en boîte et 2 h. Cette fiche fait comme la seconde.
