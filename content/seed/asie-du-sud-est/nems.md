---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: nems
langue: fr
titre: Nems au porc
nom_origine:
  texte: Chả giò, nem rán
  langue: vi
region: asie-du-sud-est
origine: [Vietnam]
type: entree
statut: brouillon
accroche: Des rouleaux croustillants de galette de riz, garnis de porc, de vermicelles et de champignons noirs.
portions: 6
preparation_min: 60
cuisson_min: 25
niveau: moyen
prix: 2
materiel: [saladier, casserole haute, thermomètre de cuisine, torchon propre, écumoire]
mots_cles: [nem, nems, rouleaux impériaux, Vietnam, porc, friture]

ingredients:
  - groupe: La farce
    liste:
      - { id: vermicelle-de-soja, nom: vermicelles de haricot mungo, quantite: 50, unite: g }
      - { id: champignon-noir, nom: champignons noirs séchés, quantite: 10, unite: g }
      - { id: porc-hache, nom: porc haché, quantite: 450, unite: g }
      - { id: carotte, nom: carotte, pluriel: carottes, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: echalote, nom: échalote, pluriel: échalotes, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sauce-poisson, nom: sauce poisson, quantite: 1, unite: c_soupe }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Les rouleaux
    liste:
      - { id: galette-de-riz, nom: galette de riz, pluriel: galettes de riz, quantite: 18, unite: piece }
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: pour la friture, quantite: 1, unite: l }
  - groupe: La sauce et le service
    liste:
      - { id: nuoc, lexique: sauce-poisson, nom: sauce poisson, quantite: 4, unite: c_soupe }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: sucre-sauce, lexique: sucre, nom: sucre, quantite: 3, unite: c_soupe }
      - { id: eau, nom: eau, detail: tiède, quantite: 12, unite: cl }
      - { id: piment-rouge, nom: piment rouge frais, pluriel: piments rouges frais, detail: haché, quantite: 1, unite: piece, regle: a_gouter }
      - { id: laitue, nom: feuille de laitue, pluriel: feuilles de laitue, quantite: 18, unite: piece }
      - { id: menthe, nom: menthe fraîche, quantite: 20, unite: g }

temps:
  - titre: La farce
    duree_min: 40
    etapes:
      - texte: Tremper {vermicelle-de-soja} et {champignon-noir} dans deux bols d’eau chaude, jusqu’à ce qu’ils soient souples.
        duree_min: 20
        note: puis égoutter et hacher
      - texte: Mélanger {porc-hache}, {carotte}, {echalote}, {ail}, {oeuf}, {sauce-poisson}, {sucre}, {poivre-noir}, les vermicelles et les champignons, jusqu’à ce que la farce se tienne.
        duree_min: 5
  - titre: Le roulage
    duree_min: 30
    etapes:
      - texte: Passer {galette-de-riz} dans l’eau tiède une par une, garnir d’une cuillère de farce et rouler serré, jusqu’à ce que le rouleau soit bien fermé.
        duree_min: 25
        note: quelques secondes suffisent
  - titre: La cuisson et la sauce
    duree_min: 30
    etapes:
      - texte: Chauffer {huile-neutre} à 170 °C dans la casserole, remplie au tiers au plus.
        duree_min: 10
      - texte: Frire quatre nems à la fois, jusqu’à ce qu’ils soient bien dorés et que la farce soit cuite à cœur.
        duree_min: 7
        note: "sans qu’ils se touchent · avec une sonde : 71 °C au centre"
      - texte: Mélanger {nuoc}, {sucre-sauce}, {eau}, {piment-rouge} et le jus de {citron-vert}, jusqu’à ce que le sucre soit fondu.
        duree_min: 3
      - texte: Servir avec {laitue} et {menthe}, pour enrouler chaque nem avant de le tremper dans la sauce.
        duree_min: 1

conservation:
  - 2 jours au réfrigérateur, cuits.
  - 2 mois au congélateur, après une première friture de 5 min.
  - Pour réchauffer, 10 min au four à 200 °C, sur une grille.

si_ca_rate:
  - probleme: Les nems éclatent.
    solution: "Ils étaient trop serrés ou trop mouillés : une galette à peine trempée et une farce égouttée."
  - probleme: Ils sont mous.
    solution: "Faites-les frire deux fois : 6 min à 170 °C, puis 2 min à 180 °C juste avant de servir."

remplacer:
  - de: galettes de riz
    vers: feuilles de brick
    ratio: "1:1"
    effet: Plus faciles à rouler. Contiennent du gluten.
  - de: porc haché
    vers: tofu ferme émietté
    ratio: "1:1"
    effet: Version sans viande, avec de la sauce soja à la place de la sauce poisson. Contient du soja.

variantes:
  - nom: Au porc et aux crevettes
    texte: Remplacez 150 g de porc par des crevettes crues hachées.
  - nom: En bo bun
    texte: Coupez-les sur un bol de vermicelles de riz, de crudités et de sauce.

conseils:
  - "Laissez les nems roulés 1 h au frais avant de les frire : ils collent moins entre eux."

sources:
  - titre: "Cha Gio : Vietnamese Fried Spring Rolls"
    auteur: Bill Leung, The Woks of Life
    url: https://thewoksoflife.com/cha-gio-vietnamese-fried-spring-rolls/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Recette des nems
    auteur: Routard.com
    url: https://www.routard.com/contenu-dossier/cid139262-recette-des-nems.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Les nems vietnamiens, fleurons de la gastronomie
    auteur: Lepetitjournal Hô Chi Minh-Ville
    url: https://lepetitjournal.com/ho-chi-minh/comprendre-vietnam/nems-vietnamiens-fleurons-gastronomie-348069
    niveau: B
    consulte_le: 2026-12-25
---

« Nem » veut dire « rouleau ». On dit nem rán dans le nord du Vietnam, chả ram dans le centre et chả giò dans le sud. Le nom français de « rouleaux impériaux » rappelle qu’ils auraient d’abord été réservés à la cour.

Les sources s’accordent sur les vermicelles, les champignons noirs, la carotte et l’œuf. La viande change : porc, poulet ou crevettes. Cette fiche prend du porc, la version la plus connue en France.
