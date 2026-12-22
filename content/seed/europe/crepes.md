---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: crepes
langue: fr
titre: Crêpes
nom_origine:
  texte: krampouezh
  langue: br
region: europe
origine: [France, Bretagne]
type: dessert
statut: brouillon
accroche: Une pâte simple, un temps de repos, une poêle bien chaude, et des crêpes fines qui se plient sans casser.
portions: 4
preparation_min: 10
cuisson_min: 30
niveau: facile
prix: 1
materiel: [saladier, fouet, poêle à crêpes ou crêpière, louche, spatule]
mots_cles: [crêpes, Bretagne, Chandeleur, goûter, dessert]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, detail: T45 ou T65, quantite: 250, unite: g }
      - { id: sucre, nom: sucre, quantite: 30, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee }
      - { id: oeuf, nom: œuf, pluriel: œufs, elision: true, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: lait, nom: lait entier, quantite: 50, unite: cl }
      - { id: beurre-pate, lexique: beurre, nom: beurre fondu, quantite: 40, unite: g }
  - groupe: La cuisson
    liste:
      - { id: beurre-poele, lexique: beurre, nom: beurre, detail: pour graisser la poêle, quantite: 15, unite: g }

temps:
  - titre: La pâte
    duree_min: 70
    etapes:
      - texte: Mélanger {farine-de-ble}, {sucre} et {sel} dans le saladier, puis creuser un puits au centre.
        duree_min: 1
      - texte: Casser {oeuf} dans le puits et ajouter un tiers de {lait}, puis fouetter du centre vers les bords, jusqu’à obtenir une pâte épaisse et lisse.
        duree_min: 3
      - texte: Verser le reste du lait petit à petit en fouettant, puis ajouter {beurre-pate}, jusqu’à ce que la pâte nappe la cuillère comme une crème liquide.
        duree_min: 3
      - texte: Couvrir et laisser reposer au réfrigérateur, jusqu’à ce que les bulles soient remontées et que la pâte ait un peu épaissi.
        duree_min: 60
        note: 30 min suffisent si vous êtes pressé
  - titre: La cuisson
    duree_min: 30
    etapes:
      - texte: Chauffer la poêle à feu moyen-vif, puis la graisser avec un papier absorbant imbibé de {beurre-poele}, jusqu’à ce qu’une goutte de pâte grésille aussitôt.
        duree_min: 2
      - texte: Verser une petite louche de pâte en tournant la poêle pour couvrir le fond, jusqu’à ce que les bords se décollent et dorent.
        duree_min: 1
      - texte: Retourner la crêpe à la spatule et cuire l’autre face, jusqu’à ce qu’elle soit tachetée de doré.
        note: environ 30 secondes
      - texte: Empiler les crêpes sur une assiette, en regraissant la poêle toutes les deux ou trois crêpes, jusqu’à la fin de la pâte.
        duree_min: 25

conservation:
  - La pâte se garde 24 h au réfrigérateur, couverte. Fouettez-la avant de l’utiliser.
  - Les crêpes cuites se gardent 2 jours au réfrigérateur, filmées, et 2 mois au congélateur, séparées par du papier cuisson.
  - Pour les réchauffer, passez-les quelques secondes dans une poêle chaude.

si_ca_rate:
  - probleme: La pâte a des grumeaux.
    solution: Filtrez-la à travers une passoire fine, ou donnez quelques coups de mixeur plongeant.
  - probleme: La première crêpe est ratée.
    solution: C’est normal, elle sert à régler la chaleur et le beurre de la poêle.
  - probleme: Les crêpes sont épaisses et cassantes.
    solution: La pâte est trop épaisse. Ajoutez du lait, un peu à la fois, jusqu’à ce qu’elle coule comme une crème liquide.

remplacer:
  - de: lait entier
    vers: moitié lait, moitié eau
    ratio: "1:1"
    effet: Crêpes plus fines et plus légères.
  - de: beurre fondu
    vers: huile neutre
    ratio: "1:1"
    effet: Goût moins beurré, pâte un peu plus souple.

variantes:
  - nom: Parfumées
    texte: Ajoutez à la pâte reposée un peu de vanille, de rhum, de cannelle ou d’eau de fleur d’oranger.
  - nom: Garnitures
    texte: Sucre, confiture, miel, chocolat fondu ou caramel au beurre salé, comme en Bretagne.
  - nom: Galettes de sarrasin
    texte: La version salée bretonne se fait avec de la farine de sarrasin, de l’eau et du sel. C’est une autre recette.

conseils:
  - Une poêle antiadhésive bien chaude est la clé. Si la pâte ne grésille pas en touchant la poêle, attendez encore.

sources:
  - titre: Recette de la pâte à crêpes bretonne
    auteur: Morbihan Tourisme
    url: https://morbihan.com/decouvrir/gastronomie-bretonne/carnet-des-recettes/recette-de-la-pate-a-crepes/
    niveau: A
    consulte_le: 2026-12-17
  - titre: La meilleure recette de pâte à crêpes
    auteur: Rédaction Meilleur du Chef
    url: https://meilleurduchef.com/fr/dossier/pate-a-crepe.html
    niveau: B
    consulte_le: 2026-12-17
---

La crêpe de froment sucrée est typique du sud de la Bretagne ; la crêpe de sarrasin, salée, l’a précédée sur les tables bretonnes. Une légende raconte qu’une bouillie renversée sur une pierre brûlante aurait donné la première crêpe. Elle est aujourd’hui associée à la Chandeleur, le 2 février.

Les sources s’accordent sur la méthode : un puits, les œufs, le lait ajouté peu à peu pour éviter les grumeaux, puis un repos. Elles varient sur le nombre d’œufs et la place du beurre ; cette fiche retient un dosage du quotidien, avec du beurre fondu dans la pâte pour des crêpes souples.
