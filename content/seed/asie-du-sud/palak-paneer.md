---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: palak-paneer
langue: fr
titre: Palak paneer
nom_origine:
  texte: पालक पनीर
  transcription: pālak panīr
  langue: hi
region: asie-du-sud
origine: [Pendjab, Inde]
type: plat
statut: brouillon
accroche: Des dés de fromage frais dans une sauce d’épinards lisse, verte et doucement épicée.
portions: 4
preparation_min: 20
cuisson_min: 25
niveau: facile
prix: 1
materiel: [grande casserole, mixeur, sauteuse, grand saladier]
mots_cles: [palak paneer, épinards, paneer, Inde, curry, végétarien, rapide]

ingredients:
  - groupe: Les épinards
    liste:
      - { id: epinard, nom: épinards frais, quantite: 500, unite: g }
      - { id: piment-vert, nom: piment vert, pluriel: piments verts, quantite: 1, unite: piece, regle: a_gouter }
      - { id: gingembre, nom: gingembre frais, quantite: 15, unite: g }
  - groupe: La sauce
    liste:
      - { id: ghee, nom: ghee, quantite: 30, unite: g }
      - { id: cumin, nom: graines de cumin, quantite: 1, unite: c_cafe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: haché finement, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en petits dés, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.25, unite: c_cafe }
      - { id: garam-masala, nom: garam masala, quantite: 0.5, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau, quantite: 10, unite: cl }
  - groupe: La fin
    liste:
      - { id: paneer, nom: paneer, detail: en dés, quantite: 250, unite: g }
      - { id: creme, nom: crème liquide entière, quantite: 4, unite: c_soupe }
      - { id: fenugrec, nom: feuilles de fenugrec séchées, quantite: 1, unite: c_cafe }

temps:
  - titre: Les épinards
    duree_min: 12
    etapes:
      - texte: Plonger {epinard} dans l’eau bouillante, jusqu’à ce que les feuilles tombent.
        duree_min: 2
      - texte: Refroidir dans un saladier d’eau glacée, puis presser.
        duree_min: 2
      - texte: Mixer avec {piment-vert} et {gingembre}, jusqu’à ce que la purée soit lisse.
        duree_min: 3
  - titre: La sauce
    duree_min: 18
    etapes:
      - texte: Chauffer {ghee} et {cumin}, jusqu’à ce que les graines crépitent.
        duree_min: 1
      - texte: Ajouter {oignon} et {ail}, jusqu’à ce que l’oignon soit doré.
        duree_min: 7
      - texte: Ajouter {tomate}, {curcuma}, {garam-masala} et {sel}, jusqu’à ce que la tomate fonde.
        duree_min: 5
      - texte: Verser la purée d’épinards et {eau}, jusqu’à ce que la sauce bouillonne.
        duree_min: 4
      - texte: Ajouter {paneer}, {creme} et {fenugrec}, jusqu’à ce que le fromage soit chaud.
        duree_min: 2

conservation:
  - 2 jours au réfrigérateur.
  - 1 mois au congélateur, la sauce seule.
  - Pour réchauffer, 5 min à feu doux avec un peu d’eau.

si_ca_rate:
  - probleme: La sauce tourne au brun.
    solution: "Les épinards ont trop cuit : 2 min dans l’eau, puis dans la glace, et 4 min dans la sauce."
  - probleme: Le paneer est dur.
    solution: Trempez-le 10 min dans l’eau chaude et ajoutez-le à la fin.

remplacer:
  - de: paneer
    vers: tofu ferme
    ratio: "1:1"
    effet: "Plus neutre : salez-le. Contient du soja."
  - de: crème
    vers: noix de cajou mixées avec les épinards
    ratio: "4 c. à soupe pour 30 g"
    effet: Sans crème, tout aussi doux. Contient des fruits à coque.
  - de: épinards frais
    vers: épinards surgelés
    ratio: "500 g pour 400 g"
    effet: Sans les blanchir. Vert un peu plus terne.

variantes:
  - nom: Paneer doré
    texte: Dorez les dés 4 min dans du ghee avant de les ajouter.

conseils:
  - Servez avec du riz ou des chapatis.

sources:
  - titre: Palak Paneer Recipe (Homestyle & Restaurant Style)
    auteur: Dassana Amit, Dassana’s Veg Recipes
    url: https://www.vegrecipesofindia.com/palak-paneer/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Palak Paneer Recipe
    auteur: Swasthi Shreekanth, Swasthi’s Recipes
    url: https://www.indianhealthyrecipes.com/?p=192
    niveau: B
    consulte_le: 2026-12-25
---

« Palak » veut dire épinard. C’est un plat du Pendjab, au menu de presque tous les restaurants indiens.

Les sources s’accordent sur des épinards à peine cuits, le fenugrec séché et le paneer ajouté en dernier. L’une les blanchit puis les refroidit, l’autre les fait sauter avec des noix de cajou : cette fiche suit la première.
