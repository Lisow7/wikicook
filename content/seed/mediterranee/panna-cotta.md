---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: panna-cotta
langue: fr
titre: Panna cotta au coulis de fraises
nom_origine:
  texte: Panna cotta
  langue: it
region: mediterranee
origine: [Piémont, Italie]
type: dessert
statut: brouillon
accroche: Une crème à la vanille qui tremble à peine, avec un coulis de fraises acidulé.
portions: 4
preparation_min: 15
cuisson_min: 10
niveau: facile
prix: 1
materiel: [casserole, quatre verres ou ramequins, mixeur, passoire fine]
mots_cles: [panna cotta, Italie, dessert, vanille, fraises, sans four, facile]

ingredients:
  - groupe: La crème
    liste:
      - { id: gelatine, nom: gélatine en feuilles, quantite: 7, unite: g }
      - { id: creme, nom: crème liquide entière, quantite: 45, unite: cl }
      - { id: lait, nom: lait entier, quantite: 15, unite: cl }
      - { id: sucre, nom: sucre, quantite: 70, unite: g }
      - { id: vanille, nom: extrait de vanille, quantite: 2, unite: c_cafe }
  - groupe: Le coulis
    liste:
      - { id: fraise, nom: fraises, quantite: 250, unite: g }
      - { id: sucre-coulis, lexique: sucre, nom: sucre, quantite: 25, unite: g }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 0.5, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La crème
    duree_min: 20
    etapes:
      - texte: Tremper {gelatine} dans un grand bol d’eau froide, jusqu’à ce que les feuilles soient souples.
        duree_min: 10
      - texte: Chauffer {creme}, {lait}, {sucre} et {vanille}, jusqu’à ce que la surface fume.
        duree_min: 5
        note: sans laisser bouillir
      - texte: Essorer la gélatine et l’ajouter hors du feu, jusqu’à ce qu’elle soit fondue.
        duree_min: 2
      - texte: Verser dans les verres.
        duree_min: 3
  - titre: Le froid
    duree_min: 300
    etapes:
      - texte: Laisser prendre au réfrigérateur 5 h, ou toute la nuit.
        duree_min: 300
  - titre: Le coulis
    duree_min: 5
    etapes:
      - texte: Mixer {fraise}, {sucre-coulis} et le jus de {citron}, jusqu’à ce que le coulis soit lisse, puis verser sur les crèmes.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, couvertes, le coulis à part.
  - "Ne se congèle pas : la crème perd son eau."

si_ca_rate:
  - probleme: La crème ne prend pas.
    solution: "La gélatine a bouilli ou il en manque : pesez-la, car le poids des feuilles change d’une marque à l’autre."
  - probleme: Elle est caoutchouteuse.
    solution: Trop de gélatine. Dans un verre, 6 g suffisent ; à démouler, montez à 8 g.

remplacer:
  - de: gélatine
    vers: agar-agar, bouilli 2 min dans la crème
    ratio: "7 g pour 2 g"
    effet: Version végétarienne, texture plus cassante.
  - de: crème et lait
    vers: lait de coco
    ratio: "1:1"
    effet: Sans lait de vache, goût de coco.
  - de: fraises
    vers: framboises surgelées
    ratio: "1:1"
    effet: Bien en hiver ; filtrez les pépins.

variantes:
  - nom: Au caramel
    texte: Remplacez le coulis par un caramel au beurre salé.

conseils:
  - Pour démouler, trempez le fond 5 s dans l’eau chaude, puis retournez sur l’assiette.

sources:
  - titre: Panna cotta, la ricetta originale
    auteur: Rossella Neri, Dissapore
    url: https://www.dissapore.com/ricette/panna-cotta/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Panna cotta, la ricetta originale per farla in casa
    auteur: Sky TG24
    url: https://tg24.sky.it/lifestyle/ricette/ricetta-panna-cotta
    niveau: B
    consulte_le: 2026-12-25
---

« Panna cotta » veut dire « crème cuite ». Le dessert vient du Piémont. On l’attribue à une femme hongroise installée dans les Langhe au début du XXe siècle, et sa recette moderne au chef Ettore Songia, dans les années 1960.

Les sources prennent 50 cl de crème pour quatre et 8 à 10 g de gélatine, pour la démouler. Servie en verre, cette fiche en met moins : la crème reste plus tendre.
