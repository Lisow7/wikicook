---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: naan
langue: fr
titre: Naans
nom_origine:
  texte: नान
  transcription: nān
  langue: hi
region: asie-du-sud
origine: [Inde, Pakistan]
type: accompagnement
statut: brouillon
accroche: Des pains moelleux au yaourt, cuits à la poêle brûlante et badigeonnés de beurre.
portions: 6
preparation_min: 25
cuisson_min: 15
niveau: facile
prix: 1
materiel: [saladier, rouleau à pâtisserie, poêle en fonte ou à fond épais]
mots_cles: [naan, pain, pain indien, Inde, végétarien]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, detail: T45 ou T55, quantite: 300, unite: g }
      - { id: levure-de-boulanger, nom: levure de boulanger sèche, quantite: 1, unite: c_cafe, regle: exact }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe }
      - { id: yaourt, nom: yaourt nature entier, detail: à température ambiante, quantite: 125, unite: g }
      - { id: eau, nom: eau, detail: tiède, quantite: 12, unite: cl }
  - groupe: La finition
    liste:
      - { id: beurre, nom: beurre fondu, quantite: 30, unite: g }

temps:
  - titre: La pâte
    duree_min: 90
    etapes:
      - texte: Délayer {levure-de-boulanger} et {sucre} dans {eau}, jusqu’à ce que la surface mousse un peu.
        duree_min: 5
      - texte: Mélanger {farine-de-ble} et {sel}, ajouter {yaourt} et l’eau à la levure, jusqu’à ce que la pâte forme une boule.
        duree_min: 3
      - texte: Pétrir, jusqu’à ce que la pâte soit souple et à peine collante.
        duree_min: 5
      - texte: Couvrir et laisser lever dans un endroit tiède, jusqu’à ce que la pâte double de volume.
        duree_min: 75
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Diviser en six boules, laisser détendre, puis étaler chacune en ovale de 5 mm d’épaisseur.
        duree_min: 5
      - texte: Cuire dans la poêle brûlante, sans matière grasse, jusqu’à ce que de grosses bulles se forment.
        duree_min: 1
      - texte: Retourner, jusqu’à ce que l’autre face soit tachetée de brun.
        duree_min: 1
      - texte: Badigeonner avec {beurre} et garder au chaud dans un torchon.
        duree_min: 1

conservation:
  - 2 jours au réfrigérateur, dans un sachet fermé.
  - 2 mois au congélateur, séparés par du papier cuisson.
  - Pour réchauffer, 1 min par face dans une poêle chaude, avec quelques gouttes d’eau.

si_ca_rate:
  - probleme: Les naans sont secs et durs.
    solution: La poêle n’était pas assez chaude, donc ils ont cuit trop longtemps.
  - probleme: La pâte colle.
    solution: Farinez le plan et vos mains, sans rajouter de farine dans la pâte.

remplacer:
  - de: yaourt nature
    vers: yaourt de soja nature
    ratio: "1:1"
    effet: Sans lait de vache si vous remplacez aussi le beurre par de l’huile. Contient du soja.
  - de: levure de boulanger sèche
    vers: levure de boulanger fraîche
    ratio: "1 c. à café pour 10 g"
    effet: Même résultat.

variantes:
  - nom: À l’ail
    texte: Mélangez au beurre fondu 1 gousse d’ail râpée et de la coriandre ciselée.
  - nom: Au fromage
    texte: Enfermez du fromage à tartiner au centre de chaque boule, puis étalez doucement. Une invention française !

conseils:
  - "Couvrez la poêle pendant la première minute : la vapeur fait gonfler les bulles."

sources:
  - titre: Simple Homemade Naan
    auteur: Alexandra Stafford, Alexandra’s Kitchen
    url: https://alexandracooks.com/2020/02/27/simple-yeasted-homemade-naan-a-step-by-step-guide/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Naan (Indian Leavened Flatbread)
    auteur: Saveur
    url: https://www.saveur.com/article/recipes/naan-indian-leavened-flatbread/
    niveau: B
    consulte_le: 2026-12-25
---

Contrairement aux pains quotidiens à la farine complète, le naan se fait à la farine blanche et à la levure. On le colle traditionnellement à la paroi brûlante d’un tandoor, le four en argile.

Les sources s’accordent sur la levure, le yaourt et une poêle très chaude, moins d’une minute ou deux par face. Cette fiche met un peu moins d’eau, pour une pâte plus facile à étaler.
