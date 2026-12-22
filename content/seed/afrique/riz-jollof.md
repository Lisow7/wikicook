---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: riz-jollof
langue: fr
titre: Riz jollof
nom_origine:
  texte: jollof rice
  langue: en
region: afrique
origine: [Nigeria, Ghana, Afrique de l’Ouest]
type: plat
statut: brouillon
accroche: Du riz cuit directement dans une sauce de poivrons, tomate et piment, rouge orangé, parfumé au thym, au laurier et au curry.
portions: 4
preparation_min: 15
cuisson_min: 55
niveau: moyen
prix: 1
materiel: [mixeur, cocotte à fond épais avec couvercle, papier aluminium]
mots_cles: [jollof, riz, Nigeria, Ghana, Sénégal, fête, tomate]

ingredients:
  - groupe: La base
    liste:
      - { id: poivron, nom: poivron rouge, pluriel: poivrons rouges, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: oignon, nom: oignon, pluriel: oignons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: piment-antillais, nom: piment antillais, pluriel: piments antillais, quantite: 1, unite: piece, regle: a_gouter, facultatif: true }
  - groupe: La sauce
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: curry, nom: curry en poudre, quantite: 2, unite: c_cafe }
      - { id: thym, nom: thym séché, quantite: 1, unite: c_cafe }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 3, unite: piece }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: Le riz
    liste:
      - { id: riz, nom: riz long étuvé, detail: "riz « incollable »", quantite: 300, unite: g }
      - { id: bouillon, nom: bouillon de volaille, quantite: 35, unite: cl }

temps:
  - titre: La base
    duree_min: 25
    etapes:
      - texte: Mixer {poivron}, {tomate}, {oignon}, {ail} et {piment-antillais}, jusqu’à obtenir une purée lisse.
        duree_min: 3
      - texte: Chauffer {huile-neutre} dans la cocotte, puis y cuire {concentre-de-tomate} en remuant, jusqu’à ce qu’il fonce et que l’huile se sépare.
        duree_min: 4
      - texte: Verser la purée, puis ajouter {curry}, {thym}, {laurier} et {sel}. Couvrir et laisser mijoter, jusqu’à ce qu’une fine couche d’huile remonte à la surface.
        duree_min: 15
  - titre: Le riz
    duree_min: 35
    etapes:
      - texte: Rincer {riz} trois fois à l’eau froide, jusqu’à ce que l’eau soit presque claire, puis bien l’égoutter.
        duree_min: 3
      - texte: Verser le riz dans la sauce avec {bouillon}, puis couvrir d’une feuille d’aluminium et du couvercle, jusqu’à ce que la vapeur ne s’échappe plus.
        duree_min: 1
      - texte: Cuire à feu doux sans remuer, jusqu’à ce que le riz ait absorbé presque tout le liquide.
        duree_min: 20
      - texte: Retourner délicatement le riz sans gratter le fond, recouvrir et cuire encore, jusqu’à ce que les grains soient tendres et détachés.
        duree_min: 10
        note: "ajouter 2 ou 3 c. à soupe d’eau si le riz est encore ferme"
      - texte: Retirer les feuilles de laurier et servir.

conservation:
  - Refroidissez vite les restes, puis gardez-les 1 jour au réfrigérateur. Réchauffez-les jusqu’à ce qu’ils fument.
  - Se congèle 1 mois, en portions.

si_ca_rate:
  - probleme: Le riz est cuit dessus mais dur dessous, ou l’inverse.
    solution: Le couvercle n’était pas étanche. Retournez le riz, ajoutez un peu d’eau, refermez bien et prolongez de 10 min.
  - probleme: Le riz est pâteux.
    solution: Trop de liquide, ou il a été remué. Étalez-le sur une plaque quelques minutes à découvert, au four chaud.
  - probleme: Le fond a attaché.
    solution: Un peu, c’est voulu, c’est le goût de fumé apprécié dans les jollofs de fête. S’il est noir, ne le grattez pas.

remplacer:
  - de: bouillon de volaille
    vers: bouillon de légumes ou eau
    ratio: "1:1"
    effet: Version végétarienne, un peu moins riche.
  - de: riz long étuvé
    vers: riz basmati
    ratio: "1:1"
    effet: Plus parfumé, mais plus fragile. Réduisez le liquide d’un quart.

variantes:
  - nom: Party jollof
    texte: Au Nigeria, le jollof des fêtes cuit dans de grandes marmites au feu de bois, qui lui donnent un goût fumé.

conseils:
  - Le piment antillais est l’un des plus forts. Gardez-le entier dans la sauce pour un plat parfumé et doux, mixez-le pour un plat piquant.

sources:
  - titre: "Nigerian party jollof : the king of rice"
    auteur: Emem Akpabio et Patrick Enaholo, The Centenary Project (Google Arts & Culture)
    url: https://artsandculture.google.com/story/FgVBNgJDD3KMJg
    niveau: A
    consulte_le: 2026-12-17
  - titre: Nigerian jollof rice
    auteur: Gabi Odebode, Food Network Kitchen
    url: https://www.foodnetwork.com/recipes/food-network-kitchen/nigerian-jollof-rice-19493519.amp
    niveau: B
    consulte_le: 2026-12-17
---

Le nom « jollof » vient de l’empire du Djolof, un royaume sénégambien. Le plat est aujourd’hui servi dans toute l’Afrique de l’Ouest, et le Nigeria et le Ghana se disputent le titre du meilleur jollof.

Les sources s’accordent sur la méthode : une purée de poivrons, tomates, oignon et piment, cuite avec curry et thym, dans laquelle le riz cuit à l’étouffée. Elles divergent sur la cuisson du riz, précuit à part ou cuit cru dans la sauce ; cette fiche retient le riz cru, cuit sous un couvercle bien fermé.
