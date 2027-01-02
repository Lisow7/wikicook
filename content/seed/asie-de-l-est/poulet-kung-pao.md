---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: poulet-kung-pao
langue: fr
titre: Poulet kung pao
nom_origine:
  texte: 宫保鸡丁
  transcription: gōngbǎo jīdīng
  langue: zh
region: asie-de-l-est
origine: [Chine, Sichuan]
type: plat
statut: brouillon
accroche: Du poulet sauté au wok, des cacahuètes, du piment séché et une sauce aigre-douce.
portions: 4
preparation_min: 20
cuisson_min: 10
niveau: moyen
prix: 2
materiel: [wok ou grande poêle, deux petits bols]
mots_cles: [kung pao, gong bao, poulet, Sichuan, Chine, wok, cacahuètes]

ingredients:
  - groupe: Le poulet
    liste:
      - { id: poulet, nom: hauts de cuisse de poulet, detail: "sans peau ni os, en dés de 2 cm", quantite: 600, unite: g }
      - { id: soja-marinade, lexique: sauce-soja, nom: sauce soja, quantite: 1, unite: c_soupe }
      - { id: fecule-marinade, lexique: fecule-de-mais, nom: fécule de maïs, quantite: 1, unite: c_soupe }
  - groupe: La sauce
    liste:
      - { id: sauce-soja, nom: sauce soja, quantite: 2, unite: c_soupe }
      - { id: vinaigre-de-riz, nom: vinaigre noir ou de riz, quantite: 3, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 1.5, unite: c_soupe }
      - { id: fecule-de-mais, nom: fécule de maïs, quantite: 2, unite: c_cafe }
      - { id: eau, nom: eau, quantite: 3, unite: c_soupe }
      - { id: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 1, unite: c_cafe }
  - groupe: Le wok
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: piment-rouge-seche, nom: piment rouge séché, pluriel: piments rouges séchés, detail: épépinés, quantite: 10, unite: piece, regle: a_gouter }
      - { id: poivre-du-sichuan, nom: poivre du Sichuan, quantite: 1, unite: c_cafe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: en lamelles, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: en lamelles, quantite: 15, unite: g }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: en tronçons, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: cacahuete, nom: cacahuètes grillées sans sel, quantite: 100, unite: g }

temps:
  - titre: La préparation
    duree_min: 20
    etapes:
      - texte: Mélanger {poulet}, {soja-marinade} et {fecule-marinade}, jusqu’à ce que la viande soit enrobée.
        duree_min: 10
      - texte: Mélanger {sauce-soja}, {vinaigre-de-riz}, {sucre}, {fecule-de-mais}, {eau} et {huile-de-sesame}, jusqu’à ce que le sucre soit fondu.
        duree_min: 2
  - titre: Le wok
    duree_min: 10
    etapes:
      - texte: Chauffer {huile-neutre} avec {piment-rouge-seche} et {poivre-du-sichuan}, jusqu’à ce que les piments foncent à peine.
        duree_min: 1
        note: ils brûlent en quelques secondes
      - texte: Saisir le poulet à feu très vif, jusqu’à ce que la viande soit dorée et ne soit plus rose.
        duree_min: 4
        note: "en deux fois si le wok est petit · avec une sonde : 74 °C au plus épais"
      - texte: Ajouter {ail}, {gingembre} et {ciboule}, jusqu’à ce que l’ail embaume.
        duree_min: 1
      - texte: Remuer la sauce, la verser d’un coup et mélanger, jusqu’à ce qu’elle soit brillante et nappe la viande.
        duree_min: 1
      - texte: Ajouter {cacahuete} hors du feu et servir aussitôt.
        duree_min: 1

conservation:
  - 2 jours au réfrigérateur. Les cacahuètes ramollissent.
  - Pour réchauffer, 3 min au wok avec une cuillère d’eau.

si_ca_rate:
  - probleme: Le poulet bout dans son jus.
    solution: "Le wok était trop plein : cuisez en deux fois, à feu très vif."
  - probleme: Le plat est amer.
    solution: Les piments ont brûlé. Jetez l’huile et recommencez, elle a pris tout le goût.

remplacer:
  - de: cacahuètes
    vers: noix de cajou
    ratio: "1:1"
    effet: Plus douces. Contiennent des fruits à coque.
  - de: poivre du Sichuan
    vers: poivre noir et zeste de citron
    ratio: "1 c. à café pour ½ c. à café"
    effet: Citronné, sans le picotement.
  - de: poulet
    vers: tofu ferme en dés
    ratio: "1:1"
    effet: Version sans viande, à dorer 6 min. Contient du soja.

variantes:
  - nom: Moins fort
    texte: Gardez 3 piments entiers, sans les ouvrir.

conseils:
  - "Préparez tout avant d’allumer le feu : la cuisson dure moins de 10 min."
  - Les piments séchés parfument l’huile ; on les laisse d’habitude au bord de l’assiette.

sources:
  - titre: Gong Bao (Kung Pao) Chicken with Peanuts
    auteur: Fuchsia Dunlop, NPR
    url: https://www.npr.org/89926061
    niveau: A
    consulte_le: 2026-12-25
  - titre: Kung Pao Chicken
    auteur: Wei Guo, Red House Spice
    url: https://www.redhousespice.com/kung-pao-chicken/
    niveau: B
    consulte_le: 2026-12-25
---

Le plat porte le titre officiel de Ding Baozhen, gouverneur du Sichuan à la fin de la dynastie Qing. On ne sait pas s’il l’a rapporté du Guizhou, goûté dans une auberge ou commandé à son cuisinier : les récits se contredisent.

Les sources s’accordent sur les dés de poulet, le piment séché, le poivre du Sichuan, le vinaigre noir et les cacahuètes. L’une prend du blanc, l’autre de la cuisse : la cuisse reste plus moelleuse.
