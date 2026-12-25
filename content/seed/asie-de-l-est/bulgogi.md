---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: bulgogi
langue: fr
titre: Bulgogi
nom_origine:
  texte: 불고기
  transcription: bulgogi
  langue: ko
region: asie-de-l-est
origine: [Corée]
type: plat
statut: brouillon
accroche: Des tranches de bœuf très fines, marinées au soja et à la poire, saisies à feu vif.
portions: 4
preparation_min: 20
cuisson_min: 10
niveau: facile
prix: 3
materiel: [saladier, râpe, poêle en fonte ou à fond épais]
mots_cles: [bulgogi, barbecue coréen, bœuf, Corée, grillade, marinade]

ingredients:
  - groupe: La viande
    liste:
      - { id: boeuf, nom: faux-filet ou rumsteck, detail: en tranches de 2 mm, quantite: 700, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en fines lamelles, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: en tronçons, quantite: 3, unite: piece, regle: entier_ou_moitie }
  - groupe: La marinade
    liste:
      - { id: sauce-soja, nom: sauce soja, quantite: 6, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 2.5, unite: c_soupe }
      - { id: mirin, nom: mirin, quantite: 2, unite: c_soupe }
      - { id: poire, nom: poire, pluriel: poires, detail: râpée, quantite: 0.5, unite: piece }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 2, unite: c_soupe }
      - { id: sesame, nom: graines de sésame, quantite: 2, unite: c_cafe }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: La cuisson et le service
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: laitue, nom: feuille de laitue, pluriel: feuilles de laitue, quantite: 16, unite: piece }

temps:
  - titre: La marinade
    duree_min: 75
    etapes:
      - texte: Mélanger {sauce-soja}, {sucre}, {mirin}, {poire}, {ail}, {huile-de-sesame}, {sesame} et {poivre-noir}, jusqu’à ce que le sucre soit fondu.
        duree_min: 5
      - texte: Enrober {boeuf}, {oignon} et {ciboule} à la main, en séparant bien les tranches.
        duree_min: 5
      - texte: Laisser mariner au réfrigérateur, une nuit au plus.
        duree_min: 60
  - titre: La cuisson
    duree_min: 10
    etapes:
      - texte: Saisir la viande dans {huile-neutre} à feu très vif, par petites quantités, jusqu’à ce que les bords caramélisent.
        duree_min: 6
      - texte: Servir aussitôt avec {laitue}, pour enrouler la viande et un peu de riz.
        duree_min: 2

conservation:
  - 3 jours au réfrigérateur, cuit.
  - 3 mois au congélateur, cru dans sa marinade.
  - Pour réchauffer, 2 min à feu vif.

si_ca_rate:
  - probleme: La viande bout dans son jus.
    solution: "La poêle était trop pleine ou pas assez chaude : une seule couche à la fois."
  - probleme: Les tranches sont trop épaisses.
    solution: "Mettez la viande 45 min au congélateur avant de la couper : elle se tranche finement."

remplacer:
  - de: poire
    vers: pomme, ou 4 c. à soupe de jus d’ananas
    effet: "L’ananas attendrit très vite : 4 h de marinade au plus."
  - de: bœuf
    vers: échine de porc ou hauts de cuisse de poulet
    ratio: "1:1"
    effet: "Moins cher : 2 min de cuisson en plus."
  - de: bœuf
    vers: pleurotes
    ratio: "1:1"
    effet: Version sans viande, marinade de 20 min.

variantes:
  - nom: Façon Séoul
    texte: Cuisez la viande avec 20 cl de bouillon, des champignons et des vermicelles de patate douce.
  - nom: En bol
    texte: Sur du riz chaud, avec un œuf au plat et du kimchi.

conseils:
  - Demandez au boucher de trancher la viande comme pour un carpaccio.

sources:
  - titre: Bulgogi (Korean BBQ Beef)
    auteur: Hyosun, Korean Bapsang
    url: https://www.koreanbapsang.com/bulgogi-korean-bbq-beef/
    niveau: B
    consulte_le: 2026-12-25
  - titre: A Brief History of Bulgogi
    auteur: Smithsonian Magazine
    url: https://www.smithsonianmag.com/arts-culture/brief-history-bulgogi-koreas-most-delicious-export-180968132/
    niveau: A
    consulte_le: 2026-12-25
---

« Bul » veut dire feu et « gogi » viande. On fait remonter le plat au maekjeok, des brochettes de l’époque Goguryeo, puis au neobiani, le bœuf mariné de la cour.

Les sources s’accordent sur la sauce soja, l’ail, le sésame et un fruit qui attendrit : la poire en Corée, l’ananas dans une version américaine. La poire est plus douce et pardonne une nuit d’attente.
