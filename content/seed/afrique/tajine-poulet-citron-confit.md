---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tajine-poulet-citron-confit
langue: fr
titre: Tajine de poulet au citron confit
region: afrique
origine: [Maroc]
type: plat
statut: brouillon
accroche: Du poulet mijoté aux oignons fondants, au gingembre et au safran, avec citron confit et olives.
portions: 4
preparation_min: 20
cuisson_min: 70
niveau: facile
prix: 2
materiel: [tajine ou cocotte avec couvercle]
mots_cles: [tajine, Maroc, poulet, citron confit, olives]

ingredients:
  - groupe: Le poulet
    liste:
      - { id: poulet, nom: morceaux de poulet, detail: cuisses et hauts de cuisse, quantite: 1.2, unite: kg }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 3, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre-moulu, lexique: gingembre, nom: gingembre moulu, quantite: 1, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: safran, nom: safran en filaments, quantite: 1, unite: pincee }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: eau, nom: eau, quantite: 25, unite: cl }
  - groupe: La finition
    liste:
      - { id: citron-confit, nom: citron confit au sel, pluriel: citrons confits au sel, detail: "rincés, écorce en lanières", quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: olive-verte, nom: olives vertes, detail: dénoyautées, quantite: 150, unite: g }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 2, unite: c_soupe }

temps:
  - titre: Le mijotage
    duree_min: 60
    etapes:
      - texte: Dorer {poulet} de tous côtés avec {huile-d-olive}, jusqu’à ce que la peau soit bien colorée.
        duree_min: 8
        note: puis réserver
      - texte: Faire suer {oignon} dans la même cocotte, jusqu’à ce que les oignons soient fondants.
        duree_min: 8
      - texte: Ajouter {ail}, {gingembre-moulu}, {curcuma}, {safran}, {sel} et {poivre-noir} en remuant, jusqu’à ce que ça embaume.
        duree_min: 1
      - texte: Remettre le poulet avec {eau}, couvrir et mijoter à feu doux, jusqu’à ce que la chair se détache de l’os et que le jus soit clair.
        duree_min: 40
        note: "avec une sonde : 74 °C au plus épais"
  - titre: La finition
    duree_min: 15
    etapes:
      - texte: Ajouter {citron-confit} et {olive-verte}, puis mijoter à découvert, jusqu’à ce que la sauce soit courte et brillante.
        duree_min: 10
      - texte: Goûter avant de resaler, puis parsemer avec {coriandre}.
        duree_min: 1
        note: le citron confit et les olives sont déjà salés

conservation:
  - 3 jours au réfrigérateur, meilleur le lendemain.
  - 3 mois au congélateur.

si_ca_rate:
  - probleme: C’est trop salé.
    solution: Rincez mieux les citrons et blanchissez les olives 1 min. Sur le moment, ajoutez de l’eau et servez avec de la semoule nature.
  - probleme: La sauce est trop liquide.
    solution: Retirez le poulet et laissez réduire à feu vif.

remplacer:
  - de: poulet
    vers: pois chiches cuits et courgettes
    ratio: "1,2 kg pour 800 g"
    effet: Version végane, 20 min de mijotage suffisent.
  - de: citron confit
    vers: zeste et jus d’un citron, avec un peu de sel
    effet: Plus frais et moins profond.

variantes:
  - nom: Aux pruneaux
    texte: "Sans citron ni olives : 200 g de pruneaux, 1 c. à soupe de miel et de la cannelle."

conseils:
  - "Dans un plat à tajine en terre, chauffez doucement, avec un diffuseur sur le gaz : la terre se fend si elle chauffe trop vite."
  - À servir avec du pain ou de la semoule.

sources:
  - titre: Poulet m’qalli aux olives et citrons confits
    auteur: Bladi.net
    url: https://www.bladi.net/recettes/poulet-m-qalli-aux-olives-et-citrons-confits.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Tajine de poulet aux olives et aux citrons confits
    auteur: Jean-Michel Cohen, Futura
    url: https://www.futura-sciences.com/sante/recettes/cuisine-tajine-poulet-olives-citrons-confits-88/
    niveau: C
    consulte_le: 2026-12-25
---

Le tajine est à la fois le plat en terre au couvercle conique et ce qu’on y mijote. Au Maroc, le poulet « m’qalli » associe safran, gingembre, citron confit et olives.

Les sources s’accordent sur l’oignon, le gingembre, deux citrons confits et des olives vertes, ajoutés à la fin. L’une prend du safran, l’autre du paprika ; cette fiche suit la première, marocaine.
