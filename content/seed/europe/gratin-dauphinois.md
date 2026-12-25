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
      - texte: Éplucher {pomme-de-terre}, puis trancher à 2 mm, jusqu’à ce que les tranches soient presque translucides.
        duree_min: 15
        note: "ne pas rincer : l’amidon lie la crème"
      - texte: Frotter le plat avec {ail}, puis le beurrer avec une partie de {beurre}.
        duree_min: 2
        note: ail coupé en deux
      - texte: Porter à frémissement {lait} avec {sel}, {poivre-noir} et {muscade}, jusqu’à ce que de petites bulles apparaissent au bord.
        duree_min: 5
  - titre: La cuisson
    duree_min: 95
    etapes:
      - texte: Ranger les tranches en couches dans le plat, en répartissant {creme} entre les couches.
        duree_min: 3
      - texte: Verser le lait chaud, jusqu’à ce que les pommes de terre soient juste couvertes.
        note: puis parsemer du reste de beurre
      - texte: Cuire au four, jusqu’à ce que le dessus soit doré et qu’un couteau entre sans résistance.
        duree_min: 90
        note: entre 1 h 30 et 2 h selon le plat
      - texte: Laisser reposer hors du four, jusqu’à ce que la crème se tienne.
        duree_min: 10

conservation:
  - 2 jours au réfrigérateur, filmé, une fois refroidi.
  - Pour réchauffer, 20 min environ au four à 150 °C, à couvert. Il se congèle mal.

si_ca_rate:
  - probleme: Le gratin est liquide.
    solution: Prolongez de 20 min. La prochaine fois, ne rincez pas les tranches.
  - probleme: La crème a tranché, avec des grains et du gras en surface.
    solution: Le four était trop chaud. Baissez à 150 °C et couvrez de papier cuisson si le dessus colore trop vite.
  - probleme: Le dessus brunit mais le centre est dur.
    solution: Couvrez le plat et poursuivez la cuisson. La prochaine fois, tranchez plus fin.

remplacer:
  - de: crème liquide entière
    vers: lait entier
    ratio: "1:1"
    effet: Plus léger, un peu moins onctueux, plus long à cuire.
  - de: lait entier et crème
    vers: boisson végétale à l’avoine et crème d’avoine
    ratio: "1:1"
    effet: Version végétale, au léger goût de céréale. Contient du gluten. Remplacez aussi le beurre par de l’huile d’olive.

variantes:
  - nom: Tout à la crème
    texte: Plus riche et plus court à cuire, comme dans certaines familles.
  - nom: Gratin savoyard
    texte: Avec du bouillon et du fromage râpé (beaufort ou comté). Ce n’est plus un gratin dauphinois.

conseils:
  - "Avec une mandoline, protégez vos doigts : poussoir ou gant anti-coupure."
  - Évitez les variétés à purée, elles s’effondrent.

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

Le gratin dauphinois vient du Dauphiné, l’ancienne province autour de Grenoble. Selon la tradition, son nom apparaît par écrit lors d’un banquet en 1788.

Les sources s’accordent sur l’essentiel : tranches fines, lait et crème, ail, cuisson longue et douce, et surtout pas de fromage. Elles divergent sur les proportions ; cette fiche mélange lait et crème, plus onctueux que le lait seul, plus léger que la crème seule.
