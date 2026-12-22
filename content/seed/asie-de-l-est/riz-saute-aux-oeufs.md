---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: riz-saute-aux-oeufs
langue: fr
titre: Riz sauté aux œufs
nom_origine:
  texte: 蛋炒饭
  transcription: dàn chǎofàn
  langue: zh
region: asie-de-l-est
origine: [Chine]
type: plat
statut: brouillon
accroche: Le riz de la veille sauté à feu vif avec des œufs brouillés et de la ciboule, prêt en dix minutes.
portions: 4
preparation_min: 5
cuisson_min: 10
niveau: facile
prix: 1
materiel: [wok ou grande poêle, spatule]
mots_cles: [riz sauté, riz frit, œufs, Chine, restes, rapide]

ingredients:
  - groupe: Le riz sauté
    liste:
      - { id: riz, nom: riz blanc cuit, detail: "de la veille, froid", quantite: 600, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, detail: battus, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: émincés, quantite: 4, unite: piece }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: sauce-soja, nom: sauce soja claire, quantite: 1, unite: c_soupe, regle: a_gouter, facultatif: true }

temps:
  - titre: Le riz sauté
    duree_min: 10
    etapes:
      - texte: Égrainer {riz} avec les doigts, jusqu’à ce qu’il n’y ait plus de paquets.
        duree_min: 2
      - texte: Chauffer {huile-neutre} dans le wok à feu vif, puis y verser {oeuf}, jusqu’à ce que le dessous prenne. Brouiller grossièrement, en les laissant encore un peu baveux.
        duree_min: 1
      - texte: Ajouter le riz sur les œufs, puis remuer et écraser à la spatule, jusqu’à ce que les grains soient séparés et enrobés d’œuf.
        duree_min: 3
      - texte: Ajouter {sel}, {ciboule} et {sauce-soja}, puis sauter encore, jusqu’à ce que le riz soit brûlant et légèrement doré par endroits.
        duree_min: 3
      - texte: Goûter, rectifier le sel et servir aussitôt.

conservation:
  - Mangez-le tout de suite. Les restes se refroidissent vite et se gardent 1 jour au réfrigérateur ; réchauffez-les jusqu’à ce qu’ils fument.

si_ca_rate:
  - probleme: Le riz colle en bloc.
    solution: Il était trop frais ou trop humide. Étalez-le sur une plaque et mettez-le au réfrigérateur 30 min avant de recommencer.
  - probleme: Le riz attache au wok.
    solution: Le wok n’était pas assez chaud ou pas assez huilé. Ajoutez un filet d’huile sur les bords.

remplacer:
  - de: ciboule
    vers: oignon rouge finement émincé
    ratio: "4 ciboules pour ½ oignon"
    effet: Goût plus fort, à faire revenir avant les œufs.

variantes:
  - nom: Aux légumes
    texte: Carottes, petits pois, brocoli en dés, revenus avant le riz.
  - nom: À l’huile de sésame
    texte: Une cuillère à café d’huile de sésame grillé, hors du feu, pour finir.

conseils:
  - Le riz cuit laissé à température ambiante peut rendre malade. Refroidissez-le vite après cuisson et gardez-le au réfrigérateur jusqu’au lendemain.
  - Si vous n’avez pas de riz de la veille, étalez du riz chaud sur une plaque et mettez-le au réfrigérateur au moins 30 min.

sources:
  - titre: Riz frit facile aux œufs
    auteur: Les Producteurs d’œufs du Canada
    url: https://lesoeufs.ca/recettes/riz-frit-facile-aux-oeufs/
    niveau: B
    consulte_le: 2026-12-17
  - titre: Easy egg fried rice
    auteur: Maggie Zhu, Omnivore’s Cookbook
    url: https://omnivorescookbook.com/egg-fried-rice/
    niveau: C
    consulte_le: 2026-12-17
---

Le riz sauté aux œufs est un plat du quotidien en Chine, né pour accommoder le riz de la veille. Simple en apparence, il demande un riz froid et sec, et un wok très chaud.

Les sources s’accordent sur la méthode : riz cuit et refroidi, œufs battus, huile, sel, ciboule. Elles divergent sur l’ordre, œufs cuits avant le riz ou versés dans un puits au milieu, et sur les légumes ; cette fiche retient les œufs d’abord et la version simple, avec les légumes en variante.
