---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: arepas
langue: fr
titre: Arepas au poulet et à l’avocat
nom_origine:
  texte: Arepas reina pepiada
  langue: es
region: ameriques
origine: [Venezuela, Colombie]
type: plat
statut: brouillon
accroche: Des galettes de maïs dorées, ouvertes et garnies de poulet, d’avocat et de citron vert.
portions: 4
preparation_min: 25
cuisson_min: 30
niveau: facile
prix: 1
materiel: [saladier, grande poêle, casserole]
mots_cles: [arepas, arepa, Venezuela, Colombie, maïs, avocat, poulet, reina pepiada]

ingredients:
  - groupe: Les arepas
    liste:
      - { id: eau, nom: eau, detail: tiède, quantite: 40, unite: cl }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: farine-de-mais-precuite, nom: farine de maïs précuite, quantite: 270, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
  - groupe: La garniture
    liste:
      - { id: poulet, nom: blancs de poulet, quantite: 400, unite: g }
      - { id: avocat, nom: avocat, pluriel: avocats, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: oignon, nom: oignon rouge, pluriel: oignons rouges, detail: haché finement, quantite: 0.5, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 15, unite: g }
      - { id: sel-garniture, lexique: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }

temps:
  - titre: La garniture
    duree_min: 25
    etapes:
      - texte: Pocher {poulet} dans l’eau frémissante salée, jusqu’à ce que la chair soit blanche à cœur.
        duree_min: 18
        note: "puis effilocher · avec une sonde : 74 °C au plus épais"
      - texte: Écraser {avocat} avec le jus de {citron-vert}, {oignon}, {coriandre} et {sel-garniture}, puis mélanger au poulet.
        duree_min: 5
  - titre: Les arepas
    duree_min: 35
    etapes:
      - texte: Dissoudre {sel} dans {eau}, puis verser {farine-de-mais-precuite} en pluie et pétrir, jusqu’à ce que la pâte soit lisse.
        duree_min: 5
      - texte: Laisser reposer, jusqu’à ce que la farine ait bu l’eau.
        duree_min: 5
      - texte: Former huit galettes de 1,5 cm d’épaisseur, mains mouillées, jusqu’à ce que le bord soit sans fissure.
        duree_min: 5
      - texte: Cuire dans {huile-neutre} à feu moyen, 8 min par face, jusqu’à ce que la croûte soit dorée et sonne creux.
        duree_min: 16
      - texte: Ouvrir les arepas au couteau et garnir.
        duree_min: 3

conservation:
  - 3 jours au réfrigérateur pour les arepas, 1 jour pour la garniture.
  - 2 mois au congélateur, les arepas seules, cuites.
  - Pour réchauffer, 5 min à la poêle à sec, ou 8 min au four à 180 °C.

si_ca_rate:
  - probleme: La pâte se fissure.
    solution: "Elle manque d’eau : mouillez vos mains et pétrissez encore."
  - probleme: Le cœur est pâteux.
    solution: "Feu trop fort : finissez 10 min au four à 180 °C."

remplacer:
  - de: poulet
    vers: haricots noirs et fromage frais
    ratio: "1:1"
    effet: L’arepa dominó, sans viande. Contient du lait.
  - de: farine de maïs précuite
    vers: polenta instantanée mixée très fin
    ratio: "1:1"
    effet: "Dépannage : pâte plus fragile."

variantes:
  - nom: À la colombienne
    texte: Plus fines, avec 100 g de fromage râpé dans la pâte.
  - nom: Pabellón
    texte: Garnies de bœuf effiloché, haricots noirs et banane plantain frite.

conseils:
  - "Ni la polenta ordinaire ni la fécule de maïs ne marchent : cherchez « harina de maíz precocida »."

sources:
  - titre: Arepas, el plato típico de Venezuela y Colombia
    auteur: Liliana Fuchs, Directo al Paladar
    url: https://www.directoalpaladar.com/ingredientes-y-alimentos/arepas-plato-tipico-venezuela-colombia-como-hacerlas-cuales-mejores-rellenos
    niveau: B
    consulte_le: 2026-12-25
  - titre: Traditional Venezuelan Arepas Recipe
    auteur: Enri Lemoine
    url: https://enrilemoine.com/en/2011/03/24/traditional-venezuelan-arepas-recipe
    niveau: B
    consulte_le: 2026-12-25
---

L’arepa est plus ancienne que les frontières : les peuples indigènes la faisaient déjà avec leur maïs. Le Venezuela et la Colombie se disputent encore son origine. Son nom viendrait d’« erepa », le maïs en langue cumanagoto.

Les sources s’accordent sur une farine précuite, un peu plus d’eau que de farine et un court repos. Elles diffèrent sur la cuisson, de 5 à 10 min par face. La garniture suit la reina pepiada, sans mayonnaise.
