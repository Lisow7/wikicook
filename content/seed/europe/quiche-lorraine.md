---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: quiche-lorraine
langue: fr
titre: Quiche lorraine
region: europe
origine: [France, Lorraine]
type: plat
statut: brouillon
accroche: "Une pâte brisée maison, des lardons fumés, des œufs et de la crème : la vraie, sans fromage."
portions: 6
preparation_min: 25
cuisson_min: 45
niveau: facile
prix: 1
materiel: [moule à tarte de 28 cm, rouleau à pâtisserie, saladier, poêle]
mots_cles: [quiche, Lorraine, lardons, tarte salée, four]

ingredients:
  - groupe: La pâte brisée
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 200, unite: g }
      - { id: beurre-pate, lexique: beurre, nom: beurre, detail: "froid, en petits dés", quantite: 100, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: eau, nom: eau, detail: bien froide, quantite: 5, unite: cl }
  - groupe: La garniture
    liste:
      - { id: lardons, nom: lardons fumés, quantite: 200, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: creme, nom: crème liquide entière, quantite: 30, unite: cl }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: muscade, nom: noix de muscade râpée, quantite: 1, unite: pincee }

temps:
  - titre: La pâte brisée
    duree_min: 40
    etapes:
      - texte: Frotter {farine-de-ble}, {sel} et {beurre-pate} du bout des doigts, jusqu’à obtenir un sable grossier.
        duree_min: 5
      - texte: Ajouter {eau} et rassembler sans trop pétrir, jusqu’à ce que la pâte forme une boule.
        duree_min: 2
      - texte: Étaler la pâte sur un plan fariné, foncer le moule et piquer le fond à la fourchette.
        duree_min: 5
      - texte: Laisser reposer au réfrigérateur, jusqu’à ce que la pâte soit ferme.
        duree_min: 30
        note: préchauffer le four à 200 °C pendant ce temps
  - titre: La garniture et la cuisson
    duree_min: 45
    etapes:
      - texte: Dorer {lardons} dans une poêle sans matière grasse, jusqu’à ce que les bords soient dorés.
        duree_min: 6
        note: puis égoutter sur du papier absorbant
      - texte: Fouetter {oeuf} avec {creme}, {poivre-noir} et {muscade}, jusqu’à ce que le mélange soit lisse.
        duree_min: 2
        note: "ne pas saler : les lardons suffisent"
      - texte: Répartir les lardons sur la pâte et verser le mélange.
        duree_min: 1
      - texte: Cuire dans le bas du four à 200 °C, jusqu’à ce que la quiche soit gonflée et dorée.
        duree_min: 35
      - texte: Laisser tiédir avant de couper.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, sous film.
  - 2 mois au congélateur, en parts.
  - "Pour réchauffer, 10 min au four à 160 °C : le micro-ondes ramollit la pâte."

si_ca_rate:
  - probleme: Le fond est détrempé.
    solution: Cuisez dans le bas du four, ou précuisez la pâte 10 min à blanc.
  - probleme: La garniture a rendu de l’eau.
    solution: "Elle a trop cuit : sortez-la dès que le centre tremble à peine."

remplacer:
  - de: lardons fumés
    vers: poireaux fondus au beurre
    ratio: "200 g pour 400 g"
    effet: Version végétarienne, plus douce. Salez la garniture. Contient du lait.
  - de: crème liquide entière
    vers: moitié crème, moitié lait
    ratio: "1:1"
    effet: Plus légère, un peu moins fondante.

variantes:
  - nom: Vosgienne
    texte: Avec 100 g de gruyère râpé. Très courante, mais ce n’est plus la recette lorraine.
  - nom: Alsacienne
    texte: Avec deux oignons émincés, fondus au beurre.

conseils:
  - "Goûtez un lardon avant d’assaisonner : leur sel varie beaucoup d’une marque à l’autre."

sources:
  - titre: La vraie recette de la quiche lorraine
    auteur: L. H., Slate
    url: https://www.slate.fr/life/79030/vraie-recette-quiche-lorraine
    niveau: B
    consulte_le: 2026-12-25
  - titre: Quiche lorraine
    auteur: French Moments
    url: https://frenchmoments.eu/quiche-lorraine/
    niveau: C
    consulte_le: 2026-12-25
---

Le mot viendrait de l’alsacien « küche ». Une quiche figure déjà au menu du duc de Lorraine Charles III, à la fin du XVIe siècle. En Lorraine, le mélange d’œufs et de crème s’appelle la migaine.

Les sources s’accordent sur la pâte brisée, les lardons, les œufs et la crème, et sur l’absence de fromage. Elles divergent sur la quantité de crème ; cette fiche en met un peu plus, pour une garniture fondante.
