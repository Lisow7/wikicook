---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: biryani-de-poulet
langue: fr
titre: Biryani de poulet
nom_origine:
  texte: हैदराबादी बिरयानी
  transcription: haidarābādī biryānī
  langue: hi
region: asie-du-sud
origine: [Inde, Hyderabad]
type: plat
statut: brouillon
accroche: Du poulet mariné au yaourt et du riz basmati au safran, cuits ensemble à l’étouffée.
portions: 6
preparation_min: 45
cuisson_min: 75
niveau: difficile
prix: 2
materiel: [cocotte à couvercle lourd, grande casserole, poêle, passoire]
mots_cles: [biryani, riz, poulet, Inde, Hyderabad, safran, fête]

ingredients:
  - groupe: Le poulet mariné
    liste:
      - { id: poulet, nom: morceaux de poulet avec os, quantite: 1, unite: kg }
      - { id: yaourt, nom: yaourt nature entier, quantite: 250, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 20, unite: g }
      - { id: garam-masala, nom: garam masala, quantite: 2, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 2, unite: c_cafe }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: piment-du-cachemire, nom: piment du Cachemire en poudre, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
  - groupe: Le riz
    liste:
      - { id: riz, nom: riz basmati, quantite: 450, unite: g }
      - { id: sel-riz, lexique: sel, nom: sel, detail: pour l’eau de cuisson, quantite: 2, unite: c_soupe }
      - { id: cardamome, nom: gousse de cardamome, pluriel: gousses de cardamome, quantite: 6, unite: piece }
      - { id: clou-de-girofle, nom: clou de girofle, pluriel: clous de girofle, quantite: 4, unite: piece }
      - { id: laurier, nom: feuille de laurier, pluriel: feuilles de laurier, quantite: 2, unite: piece }
  - groupe: Le montage
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en fines lamelles, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 10, unite: cl }
      - { id: safran, nom: safran, quantite: 3, unite: pincee }
      - { id: lait, nom: lait entier, detail: tiède, quantite: 6, unite: cl }
      - { id: ghee, nom: ghee, quantite: 40, unite: g }
      - { id: menthe, nom: menthe fraîche, detail: ciselée, quantite: 15, unite: g }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 15, unite: g }

temps:
  - titre: La marinade
    duree_min: 75
    etapes:
      - texte: Frire {oignon} dans {huile-neutre} à feu moyen, jusqu’à ce que l’oignon soit brun et croustillant.
        duree_min: 15
        note: puis égoutter
      - texte: Enrober {poulet} avec {yaourt}, {ail}, {gingembre}, {garam-masala}, {coriandre-en-poudre}, {curcuma}, {piment-du-cachemire}, {sel}, le jus de {citron} et la moitié des oignons frits.
        duree_min: 60
        note: une nuit au réfrigérateur, c’est mieux
  - titre: Le riz
    duree_min: 40
    etapes:
      - texte: Rincer {riz}, puis laisser tremper dans l’eau froide, jusqu’à ce que les grains blanchissent.
        duree_min: 30
      - texte: Cuire le riz dans une grande casserole d’eau bouillante avec {sel-riz}, {cardamome}, {clou-de-girofle} et {laurier}, jusqu’à ce que le grain s’écrase, encore dur au cœur.
        duree_min: 5
        note: puis égoutter
      - texte: Infuser {safran} dans {lait}, jusqu’à ce que le lait soit orange.
        duree_min: 5
  - titre: Le montage et la cuisson
    duree_min: 65
    etapes:
      - texte: Cuire le poulet et sa marinade à couvert dans la cocotte, à feu moyen, jusqu’à ce que la viande soit blanche tout autour.
        duree_min: 15
      - texte: Couvrir le poulet avec {menthe}, {coriandre}, le riz, le lait au safran, {ghee} et le reste des oignons.
        duree_min: 5
      - texte: Fermer avec un torchon sous le couvercle et cuire à feu très doux, jusqu’à ce que la vapeur sente le safran et que le poulet se détache de l’os.
        duree_min: 30
        note: "replier les coins du torchon sur le couvercle, loin du feu · avec une sonde : 74 °C au plus épais"
      - texte: Laisser reposer hors du feu, sans ouvrir.
        duree_min: 10

conservation:
  - 1 jour au réfrigérateur, refroidi en moins d’une heure.
  - 2 mois au congélateur, en parts.
  - Pour réchauffer, 15 min au four à 160 °C, couvert, avec une cuillère d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: Le riz est cassé et pâteux.
    solution: "Il a trop bouilli : sortez-le quand le cœur est encore dur, il finit à la vapeur."
  - probleme: Le fond a brûlé.
    solution: Le feu était trop fort. Posez la cocotte sur une poêle vide pour adoucir la chaleur.

remplacer:
  - de: poulet
    vers: légumes et paneer
    ratio: "1:1"
    effet: "Version sans viande : 10 min de précuisson suffisent. Contient du lait."
  - de: ghee
    vers: beurre
    ratio: "1:1"
    effet: Goût proche.
  - de: oignons frits maison
    vers: oignons frits du commerce
    ratio: "3 oignons pour 60 g"
    effet: Gain de 15 min. Souvent enrobés de farine de blé.

variantes:
  - nom: Au mouton
    texte: "La version de fête à Hyderabad : 1 h 30 de cuisson avant d’ajouter le riz."

conseils:
  - Servez avec un yaourt au concombre et à la menthe.

sources:
  - titre: "Hyderabadi biryani : layered chicken and rice dum biryani"
    auteur: Fuzz Ali, SBS Food
    url: https://www.sbs.com.au/food/recipe/hyderabadi-biryani-layered-chicken-and-rice-dum-biryani/tu7cceyyn
    niveau: B
    consulte_le: 2026-12-25
  - titre: Biryani
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/biryani/
    niveau: B
    consulte_le: 2026-12-25
---

Le biryani de Hyderabad est né dans les cuisines des palais, à la rencontre des cuisines moghole et du sud de l’Inde. « Dum » désigne la cuisson à l’étouffée, dans une cocotte scellée.

Les sources s’accordent sur le yaourt, les oignons frits, le riz cuit à moitié et le safran. L’une cuit le poulet cru sous le riz, l’autre le précuit : cette fiche le précuit 15 min, plus sûr sur une plaque ordinaire.
