---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: bibimbap
langue: fr
titre: Bibimbap
nom_origine:
  texte: 비빔밥
  transcription: bibimbap
  langue: ko
region: asie-de-l-est
origine: [Corée, Jeonju]
type: plat
statut: brouillon
accroche: Un bol de riz, des légumes de toutes les couleurs, du bœuf mariné, un œuf et une sauce au piment.
portions: 4
preparation_min: 35
cuisson_min: 30
niveau: moyen
prix: 2
materiel: [casserole avec couvercle, grande poêle, grande casserole, passoire]
mots_cles: [bibimbap, Corée, riz, bœuf, bol]

ingredients:
  - groupe: Le riz
    liste:
      - { id: riz, nom: riz rond, quantite: 300, unite: g }
      - { id: eau, nom: eau, quantite: 40, unite: cl }
  - groupe: Le bœuf
    liste:
      - { id: boeuf, nom: rumsteck, detail: en fines lanières, quantite: 250, unite: g }
      - { id: sauce-soja, nom: sauce soja, quantite: 2, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
  - groupe: Les légumes
    liste:
      - { id: epinard, nom: épinards frais, quantite: 250, unite: g }
      - { id: germes-de-soja, nom: germes de haricot mungo, quantite: 250, unite: g }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: en fins bâtonnets, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: champignon-de-paris, nom: champignons de Paris, detail: émincés, quantite: 150, unite: g }
      - { id: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 2, unite: c_soupe }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 2, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce et l’œuf
    liste:
      - { id: gochujang, nom: gochujang (pâte de piment coréenne), quantite: 3, unite: c_soupe }
      - { id: huile-sauce, lexique: huile-de-sesame, nom: huile de sésame grillé, elision: true, quantite: 1, unite: c_soupe }
      - { id: sucre-sauce, lexique: sucre, nom: sucre, quantite: 2, unite: c_cafe }
      - { id: eau-sauce, lexique: eau, nom: eau, quantite: 1, unite: c_soupe }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: sesame, nom: graines de sésame, quantite: 1, unite: c_soupe }

temps:
  - titre: La préparation
    duree_min: 25
    etapes:
      - texte: Mélanger {boeuf} avec {sauce-soja}, {sucre} et {ail}, puis laisser mariner pendant le reste.
        duree_min: 2
      - texte: Rincer {riz}, puis cuire à couvert et à feu doux avec {eau}, jusqu’à ce que l’eau soit absorbée.
        duree_min: 20
        note: laisser reposer 10 min hors du feu, couvert
      - texte: Mélanger {gochujang}, {huile-sauce}, {sucre-sauce} et {eau-sauce}, jusqu’à ce que la sauce soit lisse.
        duree_min: 1
  - titre: Les légumes
    duree_min: 20
    etapes:
      - texte: Plonger {germes-de-soja} dans l’eau bouillante, jusqu’à ce que les germes soient tendres mais croquants.
        duree_min: 3
        note: puis égoutter en gardant l’eau
      - texte: Plonger {epinard} dans la même eau, jusqu’à ce que les feuilles tombent.
        duree_min: 1
        note: puis rincer à l’eau froide et presser
      - texte: Assaisonner les germes et les épinards, séparément, avec {huile-de-sesame} et {sel}.
        duree_min: 1
      - texte: Sauter {carotte}, puis {champignon-de-paris}, avec la moitié de {huile-neutre}, jusqu’à ce que les légumes soient tendres.
        duree_min: 6
        note: l’un après l’autre
  - titre: Le montage
    duree_min: 10
    etapes:
      - texte: Saisir le bœuf à feu vif, jusqu’à ce que la viande soit brune.
        duree_min: 3
      - texte: Cuire {oeuf} au plat dans le reste de l’huile, jusqu’à ce que le blanc soit pris.
        duree_min: 3
      - texte: Répartir le riz dans quatre bols, ranger les légumes et le bœuf autour, puis poser l’œuf et parsemer avec {sesame}.
        duree_min: 3
        note: servir la sauce à part et tout mélanger à table

conservation:
  - 2 jours au réfrigérateur pour les légumes et le bœuf, à part du riz.
  - Le riz cuit, 1 jour, refroidi vite. L’œuf se cuit au dernier moment.

si_ca_rate:
  - probleme: Le bol est fade.
    solution: "Assaisonnez chaque légume, même un peu : la sauce ne suffit pas."
  - probleme: C’est trop piquant.
    solution: Mettez moitié moins de sauce et ajoutez un filet d’huile de sésame.

remplacer:
  - de: rumsteck
    vers: tofu ferme
    ratio: "1:1"
    effet: Version végétarienne. Contient du soja, comme la sauce.
  - de: gochujang
    vers: sauce soja, miel et piment en poudre
    ratio: "3 c. à soupe pour 2 c. à soupe, 1 c. à café et 1 pincée"
    effet: Moins épais et moins profond, mais dans l’esprit.

variantes:
  - nom: Dolsot bibimbap
    texte: Dans un bol de pierre brûlant, le riz forme une croûte dorée au fond.
  - nom: Vide-frigo
    texte: "Courgette, concombre, radis, chou, restes de viande : tout va, en petits tas séparés."

conseils:
  - Des jaunes coulants sont déconseillés aux femmes enceintes, aux jeunes enfants et aux personnes fragiles. Pour elles, cuisez les œufs jusqu’à ce que les jaunes soient pris.
  - "Le riz cuit oublié à température ambiante peut rendre malade : refroidissez-le vite et réchauffez-le bien chaud."

sources:
  - titre: Bibimbap
    auteur: Hyosun, Korean Bapsang
    url: https://www.koreanbapsang.com/bibimbap/
    niveau: A
    consulte_le: 2026-12-25
  - titre: Everything you need to know about bibimbap
    auteur: Cecilia Hae-Jin Lee, National Geographic
    url: https://www.nationalgeographic.com/travel/article/bibimbap-koreas-famous-dish
    niveau: A
    consulte_le: 2026-12-25
---

« Bibim » veut dire mélanger, et « bap », le riz. La plus ancienne recette connue figure dans un livre de cuisine de la fin du XIXe siècle ; restes de fête ou repas des champs, son origine reste discutée. La version de Jeonju compte jusqu’à trente garnitures.

Cette fiche garde la méthode coréenne : chaque légume est cuit et assaisonné à part. Elle se limite à quatre légumes faciles à trouver.
