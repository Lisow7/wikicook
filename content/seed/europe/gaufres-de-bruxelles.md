---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: gaufres-de-bruxelles
langue: fr
titre: Gaufres de Bruxelles
nom_origine:
  texte: Brusselse wafels
  langue: nl
region: europe
origine: [Bruxelles, Belgique]
type: dessert
statut: brouillon
accroche: Des gaufres hautes et légères, croustillantes dehors, à saupoudrer de sucre.
portions: 5
preparation_min: 20
cuisson_min: 30
niveau: facile
prix: 1
materiel: [gaufrier, deux saladiers, fouet, grille]
mots_cles: [gaufres, gaufre belge, Belgique, goûter, pâte levée]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 250, unite: g }
      - { id: sucre, nom: sucre, quantite: 20, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe }
      - { id: levure-de-boulanger, nom: levure de boulanger sèche, detail: 1 sachet, quantite: 7, unite: g, regle: exact }
      - { id: lait, nom: lait entier, detail: tiède, quantite: 27, unite: cl }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: eau, nom: eau, quantite: 10, unite: cl }
      - { id: beurre, nom: beurre fondu, quantite: 100, unite: g }
  - groupe: Pour servir
    liste:
      - { id: sucre-glace, lexique: sucre, nom: sucre glace, quantite: 2, unite: c_soupe, facultatif: true }

temps:
  - titre: La pâte
    duree_min: 80
    etapes:
      - texte: Délayer {levure-de-boulanger} dans {lait}, jusqu’à ce que la surface mousse un peu.
        duree_min: 5
      - texte: Séparer les blancs et les jaunes de {oeuf}.
        duree_min: 2
      - texte: Mélanger {farine-de-ble}, {sucre} et {sel}, puis ajouter les jaunes et le lait, jusqu’à ce que la pâte soit lisse.
        duree_min: 4
      - texte: Verser {eau} et {beurre}, jusqu’à ce que la pâte soit fluide et brillante.
        duree_min: 2
      - texte: Battre les blancs, jusqu’à ce qu’ils soient mousseux et encore souples.
        duree_min: 5
        note: les incorporer à la spatule, sans fouetter
      - texte: Couvrir et laisser lever, jusqu’à ce que la pâte soit gonflée et pleine de bulles.
        duree_min: 60
  - titre: La cuisson
    duree_min: 30
    etapes:
      - texte: Préchauffer le gaufrier et le graisser légèrement, jusqu’à ce qu’une goutte d’eau grésille.
        duree_min: 10
      - texte: Verser une louche de pâte, fermer et cuire, jusqu’à ce que la gaufre soit dorée et ne fume plus.
        duree_min: 4
        note: recommencer avec le reste
      - texte: Poser sur la grille et saupoudrer avec {sucre-glace}.
        duree_min: 1

conservation:
  - 1 jour à température ambiante. Elles sont bien meilleures tout de suite.
  - 1 mois au congélateur, à passer 3 min au grille-pain sans décongeler.

si_ca_rate:
  - probleme: Les gaufres sont molles.
    solution: Laissez-les cuire jusqu’à ce que la vapeur s’arrête, puis refroidir sur une grille, jamais en pile.
  - probleme: La pâte colle au gaufrier.
    solution: Il n’était pas assez chaud ou pas graissé.

remplacer:
  - de: levure de boulanger
    vers: levure chimique
    ratio: "1 sachet pour 2 c. à café"
    effet: Sans repos, un peu moins légères et moins parfumées.
  - de: eau
    vers: bière blonde
    ratio: "1:1"
    effet: Plus croustillantes, avec une pointe d’amertume. Contient de l’orge.

variantes:
  - nom: Gaufres de Liège
    texte: "Une autre recette : une pâte à brioche avec du sucre perlé, plus petite et plus dense."

conseils:
  - Servez avec du sucre glace, de la crème fouettée ou des fraises.

sources:
  - titre: Gaufres, méthode 4
    auteur: François-Xavier, Cuisine d’Aubéry
    url: https://cuisinedaubery.com/recipe/gaufres-methode-4
    niveau: B
    consulte_le: 2026-12-25
  - titre: La gaufre de Liège vs celle de Bruxelles
    auteur: RTBF
    url: https://www.rtbf.be/article/la-gaufre-de-liege-vs-celle-de-bruxelles-9884083
    niveau: A
    consulte_le: 2026-12-25
---

Le nom apparaît par écrit vers 1842, et une recette est publiée en 1874 par Philippe Cauderlier. Maurice Vermeersch la fait découvrir aux Américains à l’Exposition de New York, en 1964, sous le nom de « gaufre belge ».

Certaines recettes n’utilisent que des blancs en neige, d’autres que de la levure. Cette fiche combine les deux, comme l’une des sources : la pâte est plus légère et plus parfumée.
