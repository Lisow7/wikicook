---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: gratin-dauphinois
langue: fr
titre: Gratin dauphinois
region: europe
origine: [France, Dauphiné]
type: accompagnement
statut: brouillon
accroche: Des pommes de terre en fines tranches, cuites lentement dans le lait et la crème jusqu’à devenir fondantes, sans un gramme de fromage.
portions: 4
preparation_min: 25
cuisson_min: 90
niveau: facile
prix: 1
materiel: [plat à gratin, mandoline ou couteau, casserole]
mots_cles: [gratin, pommes de terre, Dauphiné, crème, sans fromage]

ingredients:
  - groupe: Le gratin
    liste:
      - { id: pomme-de-terre, nom: pommes de terre, detail: "à chair ferme : charlotte, monalisa", quantite: 1, unite: kg }
      - { id: lait, nom: lait entier, quantite: 40, unite: cl }
      - { id: creme, nom: crème liquide entière, quantite: 25, unite: cl }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: beurre, nom: beurre, detail: pour le plat et le dessus, quantite: 30, unite: g }
      - { id: muscade, nom: noix de muscade râpée, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }

temps:
  - titre: La préparation
    duree_min: 25
    etapes:
      - texte: Préchauffer le four à 160 °C.
      - texte: Éplucher {pomme-de-terre}, puis les trancher à 2 mm d’épaisseur, jusqu’à ce que les tranches soient presque translucides. Ne pas les rincer.
        duree_min: 15
        note: l’amidon lie la crème
      - texte: Couper {ail} en deux et en frotter le plat, puis le beurrer avec une partie de {beurre}.
        duree_min: 2
      - texte: Porter à frémissement {lait} avec {sel}, {poivre-noir} et {muscade}, jusqu’à ce que de petites bulles apparaissent au bord.
        duree_min: 5
  - titre: La cuisson
    duree_min: 95
    etapes:
      - texte: Ranger les tranches en couches régulières dans le plat, en versant un peu de {creme} entre chaque couche.
        duree_min: 3
      - texte: Verser le lait chaud, jusqu’à ce que les pommes de terre soient juste couvertes, puis parsemer le dessus du reste de beurre en petits morceaux.
      - texte: Cuire au four, jusqu’à ce que le dessus soit doré et qu’un couteau entre sans résistance au centre.
        duree_min: 90
        note: entre 1 h 30 et 2 h selon le plat
      - texte: Laisser reposer hors du four, jusqu’à ce que la crème se tienne.
        duree_min: 10

conservation:
  - 2 jours au réfrigérateur, dans le plat filmé, une fois refroidi.
  - Se réchauffe à couvert au four à 150 °C, 20 min environ. Il se congèle mal (les pommes de terre deviennent granuleuses).

si_ca_rate:
  - probleme: Le gratin est liquide.
    solution: Les pommes de terre ont été rincées ou n’ont pas assez cuit. Prolongez la cuisson de 20 min ; la prochaine fois, ne rincez pas les tranches.
  - probleme: La crème a tranché, avec des grains et du gras en surface.
    solution: Le four était trop chaud. Baissez à 150 °C et couvrez d’une feuille de papier cuisson si le dessus colore trop vite.
  - probleme: Le dessus brunit mais le centre est dur.
    solution: Couvrez le plat et poursuivez la cuisson. Des tranches plus fines cuisent plus régulièrement.

remplacer:
  - de: crème liquide entière
    vers: lait entier
    ratio: "1:1"
    effet: Gratin plus léger, un peu moins onctueux. Le plat doit cuire plus longtemps pour épaissir.
  - de: lait entier et crème
    vers: boisson végétale à l’avoine et crème d’avoine
    ratio: "1:1"
    effet: Version sans lait de vache, au goût légèrement céréalier. Remplacez aussi le beurre par de l’huile d’olive.

variantes:
  - nom: Tout à la crème
    texte: Certaines familles n’utilisent que de la crème. Le gratin est plus riche et plus court à cuire.
  - nom: Gratin savoyard
    texte: Avec du bouillon à la place du lait et du fromage râpé (beaufort ou comté). Ce n’est plus un gratin dauphinois.

conseils:
  - Une mandoline tranche vite et régulièrement, mais protégez vos doigts avec le poussoir ou un gant anti-coupure.
  - "Choisissez des pommes de terre qui se tiennent à la cuisson : les variétés à purée s’effondrent."

sources:
  - titre: Gratin dauphinois
    auteur: Alpes Isère, office de tourisme de l’Isère
    url: https://www.alpes-isere.com/decouvrir-lisere/gratin-dauphinois
    niveau: A
    consulte_le: 2026-12-17
  - titre: La vraie recette du gratin dauphinois
    auteur: Slate.fr
    url: https://www.slate.fr/story/95069/vraie-recette-gratin-dauphinois
    niveau: B
    consulte_le: 2026-12-17
---

Le gratin dauphinois vient du Dauphiné, l’ancienne province autour de Grenoble. Selon la tradition rapportée par la presse culinaire, son nom apparaît par écrit lors d’un banquet en 1788. Les pommes de terre y étaient cultivées avant que Parmentier ne les popularise dans le reste du pays.

Les sources s’accordent sur l’essentiel : pommes de terre à chair ferme en tranches fines, lait et crème, ail, cuisson longue et douce, et surtout pas de fromage. Elles divergent sur les proportions de lait et de crème ; cette fiche retient un mélange, plus onctueux qu’au lait seul et plus léger qu’à la crème seule.
