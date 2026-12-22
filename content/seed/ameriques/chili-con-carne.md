---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: chili-con-carne
langue: fr
titre: Chili con carne
region: ameriques
origine: [États-Unis, Texas, Mexique]
type: plat
statut: brouillon
accroche: Du bœuf haché, des haricots rouges et des tomates longuement mijotés au cumin, à l’origan et au piment.
portions: 4
preparation_min: 15
cuisson_min: 60
niveau: facile
prix: 2
materiel: [cocotte ou faitout, cuillère en bois]
mots_cles: [chili, chili con carne, Texas, bœuf, haricots rouges, piment]

ingredients:
  - groupe: Le chili
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: poivron, nom: poivron rouge, pluriel: poivrons rouges, detail: en dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 500, unite: g }
      - { id: piment-en-poudre, nom: piment en poudre pour chili, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: cumin, nom: cumin en poudre, quantite: 1, unite: c_cafe }
      - { id: origan, nom: origan séché, elision: true, quantite: 1, unite: c_cafe }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 1, unite: c_soupe }
      - { id: tomate, nom: tomates concassées en boîte, quantite: 800, unite: g }
      - { id: haricots-rouges, nom: haricots rouges cuits, detail: "égouttés, 2 boîtes", quantite: 500, unite: g }
      - { id: eau, nom: eau, elision: true, quantite: 20, unite: cl }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }

temps:
  - titre: La base
    duree_min: 15
    etapes:
      - texte: Chauffer {huile-neutre} dans la cocotte, puis y faire suer {oignon} et {poivron}, jusqu’à ce qu’ils soient tendres.
        duree_min: 6
      - texte: Ajouter {ail} et {boeuf-hache}, puis émietter la viande à la cuillère, jusqu’à ce qu’elle soit dorée, sans rose.
        duree_min: 6
      - texte: Ajouter {piment-en-poudre}, {cumin}, {origan} et {concentre-de-tomate}, puis remuer, jusqu’à ce que les épices embaument.
        duree_min: 2
  - titre: Le mijotage
    duree_min: 45
    etapes:
      - texte: Verser {tomate}, {eau} et {sel}, puis couvrir et laisser mijoter à feu doux, jusqu’à ce que la sauce épaississe.
        duree_min: 30
      - texte: Ajouter {haricots-rouges} et mijoter à découvert, jusqu’à ce que le chili soit épais et nappant.
        duree_min: 15
      - texte: Goûter et ajuster le sel et le piment. Servir avec du riz, des tortillas ou du pain de maïs.

conservation:
  - 4 jours au réfrigérateur ; il est meilleur réchauffé le lendemain.
  - 3 mois au congélateur.

si_ca_rate:
  - probleme: C’est trop piquant.
    solution: Ajoutez une boîte de tomates ou de haricots, et servez avec de la crème aigre ou du fromage râpé.
  - probleme: C’est trop liquide.
    solution: Laissez réduire à découvert, ou écrasez quelques haricots pour épaissir.
  - probleme: C’est un peu acide.
    solution: Une pincée de sucre, ou un carré de chocolat noir, arrondit la tomate.

remplacer:
  - de: bœuf haché
    vers: lentilles brunes cuites
    ratio: "500 g pour 400 g cuites"
    effet: Version végétarienne (sin carne), à mijoter moins longtemps.
  - de: piment en poudre pour chili
    vers: paprika fumé et piment de Cayenne
    ratio: "2 c. à café pour 1,5 de paprika et 1 pincée de Cayenne"
    effet: Goût fumé proche.

variantes:
  - nom: Texan, sans haricots
    texte: Au Texas, le chili se fait souvent sans haricots, avec du bœuf en morceaux mijoté 3 h et un mélange de piments séchés (ancho, chipotle).
  - nom: Haricots secs
    texte: 250 g de haricots secs, trempés 12 h puis cuits environ 1 h avant de les ajouter.

conseils:
  - Les haricots rouges secs doivent tremper puis bouillir au moins 10 min avant de mijoter. Crus ou mal cuits, ils sont toxiques. Ceux en boîte sont déjà cuits.

sources:
  - titre: Chili con carne
    auteur: Chef Philippe, Meilleur du Chef
    url: https://meilleurduchef.com/fr/recette/chili-con-carne.html
    niveau: B
    consulte_le: 2026-12-17
  - titre: Texas-style chili con carne
    auteur: Jennifer Segal, Once Upon a Chef
    url: https://www.onceuponachef.com/recipes/chili-con-carne.html
    niveau: C
    consulte_le: 2026-12-17
---

Le chili con carne (« piment avec viande ») est un ragoût de bœuf épicé né dans le sud des États-Unis, au Texas, aux influences mexicaines.

Les sources s’accordent sur la viande de bœuf, l’oignon, l’ail, le cumin, l’origan et le piment. Elles divergent sur les haricots et la forme de la viande : le chili texan se fait sans haricots, avec du bœuf en morceaux ; la version la plus répandue en France, avec du bœuf haché et des haricots rouges. Cette fiche retient cette dernière, plus rapide, et propose la texane en variante.
