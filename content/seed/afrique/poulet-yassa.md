---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: poulet-yassa
langue: fr
titre: Poulet yassa
region: afrique
origine: [Sénégal, Casamance]
type: plat
statut: brouillon
accroche: Du poulet mariné au citron et à la moutarde, puis mijoté sous une montagne d’oignons fondants.
portions: 6
preparation_min: 25
cuisson_min: 70
niveau: facile
prix: 1
materiel: [grand saladier, cocotte avec couvercle, casserole]
mots_cles: [yassa, poulet yassa, Sénégal, citron, oignons]

ingredients:
  - groupe: La marinade
    liste:
      - { id: poulet, nom: morceaux de poulet, quantite: 1.5, unite: kg }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: moutarde, nom: moutarde de Dijon, quantite: 2, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce
    liste:
      - { id: oignon, nom: oignons, detail: émincés, quantite: 1, unite: kg }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
      - { id: piment-antillais, nom: piment antillais, pluriel: piments antillais, detail: entier, quantite: 1, unite: piece, regle: a_gouter }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 2, unite: piece }
      - { id: eau, nom: eau, quantite: 25, unite: cl }
  - groupe: Pour servir
    liste:
      - { id: riz, nom: riz blanc, quantite: 450, unite: g }

temps:
  - titre: La marinade
    duree_min: 120
    etapes:
      - texte: Mélanger le jus de {citron}, {moutarde}, {ail}, {sel} et {poivre-noir}, puis enrober {poulet} et {oignon}.
        duree_min: 5
      - texte: Couvrir et laisser mariner au réfrigérateur.
        duree_min: 120
        note: ou une nuit
  - titre: La cuisson
    duree_min: 70
    etapes:
      - texte: Égoutter le poulet et le dorer dans la cocotte avec {huile-neutre}, jusqu’à ce que la peau soit bien brune.
        duree_min: 12
        note: puis réserver ; encore meilleur grillé au charbon
      - texte: Ajouter les oignons égouttés et cuire à feu moyen, jusqu’à ce que les oignons soient fondants et dorés.
        duree_min: 20
      - texte: Verser la marinade avec {eau}, {laurier} et {piment-antillais}, jusqu’à ce que la sauce bouille.
        duree_min: 5
        note: sans couper le piment
      - texte: Remettre le poulet, couvrir et mijoter à feu doux, jusqu’à ce que la chair se détache de l’os et que le jus soit clair.
        duree_min: 30
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Cuire {riz} à part, puis servir le poulet dessus, avec beaucoup d’oignons.
        duree_min: 15

conservation:
  - 3 jours au réfrigérateur, sans le riz.
  - 3 mois au congélateur, sans le riz.

si_ca_rate:
  - probleme: C’est trop acide.
    solution: "Ajoutez une pincée de sucre et laissez mijoter encore : les oignons adoucissent la sauce."
  - probleme: Les oignons brûlent.
    solution: Baissez le feu et ajoutez une cuillère de marinade.

remplacer:
  - de: poulet
    vers: poisson blanc à chair ferme
    ratio: "1,5 kg pour 1 kg"
    effet: "Le yassa de poisson : 30 min de marinade et 10 min de cuisson suffisent."
  - de: moutarde
    vers: rien
    effet: Fréquent aussi au Sénégal. Un peu moins relevé.

variantes:
  - nom: Aux olives
    texte: Une poignée d’olives vertes, 10 min avant la fin.

conseils:
  - "Ne réutilisez jamais la marinade crue telle quelle : elle a touché le poulet cru, elle doit bouillir dans la sauce."
  - Un piment antillais entier parfume sans trop piquer. S’il éclate, le plat devient très fort.

sources:
  - titre: Poulet au yassa
    auteur: Au Sénégal
    url: https://www.au-senegal.com/poulet-au-yassa,3445.html?lang=fr
    niveau: B
    consulte_le: 2026-12-25
  - titre: Yassa chicken
    auteur: Anto Cocagne, SBS Food
    url: https://www.sbs.com.au/food/recipe/yassa-chicken/2efg12iqk
    niveau: B
    consulte_le: 2026-12-25
---

Le yassa vient de Casamance, dans le sud du Sénégal. On le sert aujourd’hui dans toute l’Afrique de l’Ouest, au poulet le plus souvent, parfois au poisson.

Les sources s’accordent sur le citron et beaucoup d’oignons, pas sur la moutarde ni sur la marinade, de 20 min à une nuit. Cette fiche met de la moutarde et deux heures de marinade.
