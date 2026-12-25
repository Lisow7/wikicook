---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: moussaka
langue: fr
titre: Moussaka grecque
nom_origine:
  texte: μουσακάς
  transcription: mousakás
  langue: el
region: mediterranee
origine: [Grèce]
type: plat
statut: brouillon
accroche: Des aubergines fondantes, une viande hachée à la cannelle et une épaisse couche de béchamel dorée.
portions: 8
preparation_min: 45
cuisson_min: 120
niveau: moyen
prix: 2
materiel: [grand plat à gratin, deux plaques de four, sauteuse, casserole, fouet]
mots_cles: [moussaka, Grèce, aubergine, agneau, four]

ingredients:
  - groupe: Les légumes
    liste:
      - { id: aubergine, nom: aubergines, detail: en tranches de 1 cm, quantite: 1.2, unite: kg }
      - { id: pomme-de-terre, nom: pommes de terre, detail: en tranches fines, quantite: 500, unite: g }
      - { id: huile-legumes, lexique: huile-d-olive, nom: huile d’olive, elision: true, quantite: 5, unite: c_soupe }
      - { id: sel-legumes, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La viande
    liste:
      - { id: huile-viande, lexique: huile-d-olive, nom: huile d’olive, elision: true, quantite: 1, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: agneau-hache, nom: agneau ou bœuf haché, quantite: 700, unite: g }
      - { id: vin-rouge, nom: vin rouge, quantite: 10, unite: cl }
      - { id: tomate, nom: tomates concassées en boîte, quantite: 400, unite: g }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: cannelle, nom: cannelle en poudre, quantite: 0.5, unite: c_cafe }
      - { id: origan, nom: origan séché, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La béchamel
    liste:
      - { id: beurre, nom: beurre, quantite: 100, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 100, unite: g }
      - { id: lait, nom: lait entier, quantite: 90, unite: cl }
      - { id: jaune, lexique: oeuf, nom: jaune d’œuf, pluriel: jaunes d’œufs, quantite: 2, unite: piece }
      - { id: pecorino, nom: kefalotyri ou pecorino râpé, quantite: 80, unite: g }
      - { id: muscade, nom: noix de muscade râpée, quantite: 2, unite: pincee }

temps:
  - titre: Les légumes
    duree_min: 40
    etapes:
      - texte: Étaler {aubergine} et {pomme-de-terre} sur les plaques, puis badigeonner avec {huile-legumes} et saler avec {sel-legumes}.
        duree_min: 5
        note: séparément
      - texte: Cuire au four à 200 °C, jusqu’à ce que les aubergines soient dorées et fondantes.
        duree_min: 30
        note: retourner à mi-cuisson
  - titre: La viande
    duree_min: 45
    etapes:
      - texte: Faire suer {oignon} et {ail} dans la sauteuse avec {huile-viande}, jusqu’à ce que l’oignon soit translucide.
        duree_min: 8
      - texte: Ajouter {agneau-hache} à feu vif en l’émiettant, jusqu’à ce que la viande soit brune, sans rose.
        duree_min: 8
      - texte: Ajouter {vin-rouge}, {tomate}, {concentre-de-tomate}, {cannelle}, {origan} et {sel}, puis mijoter, jusqu’à ce que la sauce soit presque sèche.
        duree_min: 25
  - titre: La béchamel
    duree_min: 15
    etapes:
      - texte: Faire fondre {beurre}, ajouter {farine-de-ble} et remuer, jusqu’à ce que le mélange mousse.
        duree_min: 3
      - texte: Verser {lait} peu à peu en fouettant, puis cuire, jusqu’à ce que la sauce soit très épaisse.
        duree_min: 10
      - texte: Retirer du feu et incorporer {jaune}, {muscade} et la moitié de {pecorino}.
        duree_min: 1
  - titre: Le montage et la cuisson
    duree_min: 80
    etapes:
      - texte: Ranger les pommes de terre, la moitié des aubergines, la viande, puis le reste des aubergines dans le plat.
        duree_min: 5
      - texte: Couvrir de béchamel et du reste de fromage, puis cuire à 180 °C, jusqu’à ce que le dessus soit bien doré.
        duree_min: 50
      - texte: Laisser reposer avant de couper, jusqu’à ce que la moussaka se tienne.
        duree_min: 25

conservation:
  - 3 jours au réfrigérateur, couverte.
  - 2 mois au congélateur, en parts.
  - Pour réchauffer, 30 min au four à 150 °C.

si_ca_rate:
  - probleme: Le plat baigne dans l’huile.
    solution: "Les aubergines ont été frites : au four, elles boivent beaucoup moins."
  - probleme: Les couches glissent.
    solution: Réduisez plus la viande et laissez reposer au moins 25 min.

remplacer:
  - de: agneau ou bœuf haché
    vers: lentilles brunes cuites
    ratio: "700 g pour 600 g"
    effet: Version sans viande, 15 min de mijotage suffisent.
  - de: kefalotyri
    vers: parmesan ou gruyère
    ratio: "1:1"
    effet: Moins salé, dore aussi bien.

variantes:
  - nom: Sans pommes de terre
    texte: "Très courante aussi : comptez 500 g d’aubergines en plus."

conseils:
  - Préparée le matin et réchauffée le soir, elle se coupe mieux.

sources:
  - titre: Traditional Moussaka recipe
    auteur: Eli K. Giannopoulos, My Greek Dish
    url: https://www.mygreekdish.com/recipe/mousakas/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Everything you need to know about moussaka, the classic Greek dish
    auteur: Felicity Cloake, National Geographic
    url: https://www.nationalgeographic.com/travel/article/everything-you-need-to-know-about-moussaka-classic-greek-dish
    niveau: A
    consulte_le: 2026-12-25
---

Un livre de Bagdad du XIIIe siècle décrit déjà un plat d’aubergines en couches, et le nom viendrait de l’arabe. La béchamel, elle, date du début du XXe siècle : le cuisinier grec Nikolaos Tselementes l’a ajoutée.

Les sources s’accordent sur l’aubergine, la viande à la tomate et à la cannelle, et la béchamel au fromage. La pomme de terre est facultative. Cette fiche cuit les légumes au four, au lieu de les frire.
