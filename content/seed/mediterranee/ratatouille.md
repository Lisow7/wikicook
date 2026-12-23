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
      - texte: Dorer {aubergine} à feu vif avec une partie de {huile-d-olive}, jusqu’à ce que les dés soient dorés de tous côtés.
        duree_min: 8
        note: puis égoutter dans la passoire
      - texte: Dorer {courgette} de la même façon, jusqu’à ce que les dés soient dorés, mais encore fermes.
        duree_min: 7
        note: puis égoutter
      - texte: Dorer {poivron} de la même façon, jusqu’à ce que la peau commence à cloquer.
        duree_min: 8
        note: puis égoutter
      - texte: Faire suer {oignon} dans le reste d’huile, jusqu’à ce que les oignons soient tendres et blonds.
        duree_min: 6
  - titre: Le mijotage
    duree_min: 50
    etapes:
      - texte: Plonger {tomate} 30 secondes dans l’eau bouillante, puis peler, épépiner et concasser.
        duree_min: 5
      - texte: Réunir tous les légumes dans la cocotte, puis mélanger avec {ail}, {bouquet-garni}, {sel} et {poivre-noir}.
        duree_min: 2
      - texte: Mijoter à couvert et à feu très doux, jusqu’à ce que les légumes soient fondants, mais gardent leur forme.
        duree_min: 45
        note: ou au four à 150 °C
      - texte: Retirer le bouquet garni, puis ciseler {basilic} au moment de servir.

conservation:
  - 3 jours au réfrigérateur, souvent meilleure le lendemain.
  - 3 mois au congélateur, en portions.
  - Se mange chaude, tiède ou froide.

si_ca_rate:
  - probleme: La ratatouille baigne dans l’eau.
    solution: Faites réduire à découvert. La prochaine fois, dorez à feu vif, en petites quantités.
  - probleme: Les légumes sont en purée.
    solution: Servez-la en tartinade, et raccourcissez le mijotage la prochaine fois.
  - probleme: Les aubergines boivent toute l’huile.
    solution: C’est normal. Gardez le feu vif, elles la rendent en dorant.

remplacer:
  - de: tomates fraîches
    vers: tomates pelées en boîte
    ratio: "1:1"
    effet: Un bon dépannage hors saison, un peu plus acide.
  - de: poivrons rouges et jaunes
    vers: poivrons verts
    ratio: "1:1"
    effet: Plus végétal et un peu amer.

variantes:
  - nom: Tout ensemble
    texte: Les légumes l’un après l’autre dans la même cocotte. Plus rapide, saveurs moins distinctes.
  - nom: Au four
    texte: Mijotage au four, sous papier cuisson et couvercle, comme la Ville de Nice.

conseils:
  - Dorer les légumes un par un prend du temps, mais c’est ce qui donne à chacun son goût.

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

Un plat de Nice et de la Provence, à son meilleur de juillet à octobre, quand les légumes du soleil sont mûrs.

Les sources s’accordent sur les légumes, pas sur la méthode : dorés à part, comme la Ville de Nice, ou cuits ensemble. Cette fiche les dore à part, plus long mais plus savoureux.
