---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: ratatouille
langue: fr
titre: Ratatouille niçoise
nom_origine:
  texte: ratatouïa nissarda
  langue: oc
region: mediterranee
origine: [France, Nice]
type: plat
statut: brouillon
accroche: Chaque légume de l’été doré à part dans l’huile d’olive, puis tous réunis pour mijoter doucement avec la tomate.
portions: 4
preparation_min: 30
cuisson_min: 75
niveau: moyen
prix: 2
materiel: [grande poêle, cocotte, passoire, couteau d’office]
mots_cles: [ratatouille, Nice, légumes d’été, végan, huile d’olive]

ingredients:
  - groupe: Les légumes
    liste:
      - { id: aubergine, nom: aubergines, detail: "en dés de 2 à 3 cm", quantite: 600, unite: g }
      - { id: courgette, nom: courgettes, detail: "en dés de 2 à 3 cm", quantite: 600, unite: g }
      - { id: poivron, nom: poivrons rouges et jaunes, detail: "épépinés, en dés", quantite: 300, unite: g }
      - { id: oignon, nom: oignons, detail: en dés, quantite: 200, unite: g }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 10, unite: cl }
  - groupe: Le mijotage
    liste:
      - { id: tomate, nom: tomates bien mûres, quantite: 600, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: bouquet-garni, nom: bouquet garni, pluriel: bouquets garnis, detail: "thym, laurier, queues de persil", quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: basilic, nom: feuille de basilic, pluriel: feuilles de basilic, quantite: 6, unite: piece }

temps:
  - titre: Les légumes, un par un
    duree_min: 35
    etapes:
      - texte: Chauffer une partie de {huile-d-olive} dans la poêle, puis y faire dorer {aubergine} à feu vif, jusqu’à ce que les dés soient dorés sur toutes les faces. Égoutter dans la passoire.
        duree_min: 8
      - texte: Faire de même avec {courgette}, jusqu’à ce qu’elles soient dorées mais encore fermes. Égoutter.
        duree_min: 7
      - texte: Faire de même avec {poivron}, jusqu’à ce que la peau commence à cloquer. Égoutter.
        duree_min: 8
      - texte: Faire suer {oignon} dans le reste d’huile, jusqu’à ce qu’ils soient tendres et blonds.
        duree_min: 6
  - titre: Le mijotage
    duree_min: 50
    etapes:
      - texte: Peler {tomate} après 30 secondes dans l’eau bouillante, puis les épépiner et les concasser.
        duree_min: 5
      - texte: Réunir tous les légumes égouttés dans la cocotte avec les tomates, {ail}, {bouquet-garni}, {sel} et {poivre-noir}, jusqu’à ce que tout soit bien mélangé.
        duree_min: 2
      - texte: Couvrir et laisser mijoter à feu très doux ou au four à 150 °C, jusqu’à ce que les légumes soient fondants mais gardent leur forme.
        duree_min: 45
      - texte: Retirer le bouquet garni, puis ciseler {basilic} et les ajouter au moment de servir.

conservation:
  - 3 jours au réfrigérateur ; elle est souvent meilleure le lendemain.
  - 3 mois au congélateur, en portions.
  - Se mange chaude, tiède ou froide.

si_ca_rate:
  - probleme: La ratatouille baigne dans l’eau.
    solution: Faites réduire à découvert quelques minutes. La prochaine fois, dorez les légumes à feu vif et en petites quantités pour qu’ils ne cuisent pas à l’étouffée.
  - probleme: Les légumes sont en purée.
    solution: Le mijotage était trop long ou trop fort. Servez-la en tartinade sur du pain grillé, et raccourcissez la cuisson la prochaine fois.
  - probleme: Les aubergines boivent toute l’huile.
    solution: C’est normal au début. Gardez le feu vif, elles la rendent en dorant.

remplacer:
  - de: tomates fraîches
    vers: tomates pelées en boîte
    ratio: "1:1"
    effet: Hors saison, un bon dépannage, au goût un peu plus acide.
  - de: poivrons rouges et jaunes
    vers: poivrons verts
    ratio: "1:1"
    effet: Goût plus végétal et un peu amer.

variantes:
  - nom: Tout ensemble
    texte: Beaucoup de recettes cuisent les légumes ensemble dans la même cocotte, l’un après l’autre. C’est plus rapide, mais les saveurs se distinguent moins.
  - nom: Au four
    texte: Le mijotage peut se faire au four, sous un papier cuisson et un couvercle, comme le recommande la recette de la Ville de Nice.

conseils:
  - Dorer les légumes séparément demande de la patience, mais c’est ce qui donne à chacun son goût.

sources:
  - titre: La ratatouille niçoise
    auteur: Ville de Nice
    url: https://www.nice.fr/ressources/ratatouille
    niveau: A
    consulte_le: 2026-12-17
  - titre: Ratatouille niçoise
    auteur: Chef Philippe, Meilleur du Chef
    url: https://meilleurduchef.com/en/recipe/ratatouille-nicoise-recipe.html
    niveau: B
    consulte_le: 2026-12-17
---

La ratatouille est un plat de Nice et de la Provence, préparé quand les légumes du soleil sont à leur meilleur, de juillet à octobre.

Les sources s’accordent sur les légumes : aubergines, courgettes, poivrons, oignons, tomates, ail, huile d’olive, herbes. Elles divergent sur la méthode : la Ville de Nice dore chaque légume à part avant de les réunir, d’autres recettes les cuisent ensemble dans la même cocotte. Cette fiche retient la cuisson séparée, plus longue mais plus savoureuse.
