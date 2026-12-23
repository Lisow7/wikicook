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
      - texte: Faire suer {oignon} et {poivron} dans la cocotte avec {huile-neutre}, jusqu’à ce que les légumes soient tendres.
        duree_min: 6
      - texte: Ajouter {ail} et {boeuf-hache}, puis émietter à la cuillère, jusqu’à ce que la viande soit dorée, sans rose.
        duree_min: 6
      - texte: Ajouter {piment-en-poudre}, {cumin}, {origan} et {concentre-de-tomate} en remuant, jusqu’à ce que ça embaume.
        duree_min: 2
  - titre: Le mijotage
    duree_min: 45
    etapes:
      - texte: Ajouter {tomate}, {eau} et {sel}, puis mijoter à couvert et à feu doux, jusqu’à ce que la sauce épaississe.
        duree_min: 30
      - texte: Ajouter {haricots-rouges} et mijoter à découvert, jusqu’à ce que le chili soit épais et nappant.
        duree_min: 15
      - texte: Goûter, puis ajuster le sel et le piment.
        note: à servir avec du riz, des tortillas ou du pain de maïs

conservation:
  - 4 jours au réfrigérateur, meilleur le lendemain.
  - 3 mois au congélateur.

si_ca_rate:
  - probleme: C’est trop piquant.
    solution: Ajoutez des tomates ou des haricots, et servez avec de la crème aigre ou du fromage râpé.
  - probleme: C’est trop liquide.
    solution: Laissez réduire à découvert, ou écrasez quelques haricots.
  - probleme: C’est un peu acide.
    solution: Ajoutez une pincée de sucre ou un carré de chocolat noir.

remplacer:
  - de: bœuf haché
    vers: lentilles brunes cuites
    ratio: "500 g pour 400 g cuites"
    effet: Version végétarienne (sin carne), plus courte à mijoter.
  - de: piment en poudre pour chili
    vers: paprika fumé et piment de Cayenne
    ratio: "2 c. à café pour 1,5 de paprika et 1 pincée de Cayenne"
    effet: Goût fumé proche.

variantes:
  - nom: Texan, sans haricots
    texte: Du bœuf en morceaux, mijoté 3 h avec des piments séchés (ancho, chipotle). Fréquent au Texas.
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

Le chili con carne (« piment avec viande ») est né au Texas, dans le sud des États-Unis, avec des influences mexicaines.

Les sources s’accordent sur le bœuf, l’oignon, l’ail, le cumin, l’origan et le piment, pas sur les haricots. Cette fiche retient le bœuf haché et les haricots rouges, la version la plus répandue en France et la plus rapide ; la texane est en variante.
