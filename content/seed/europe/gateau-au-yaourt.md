---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: gateau-au-yaourt
langue: fr
titre: Gâteau au yaourt
region: europe
origine: [France]
type: dessert
statut: brouillon
accroche: "Le premier gâteau de beaucoup d’enfants : tout se mesure avec le pot de yaourt."
portions: 8
preparation_min: 10
cuisson_min: 35
niveau: facile
prix: 1
materiel: [moule à cake ou rond, saladier, fouet, papier cuisson]
mots_cles: [gâteau au yaourt, goûter, enfants, gâteau, facile, sans balance]

ingredients:
  - groupe: La pâte
    liste:
      - { id: yaourt, nom: yaourt nature, detail: 1 pot, quantite: 125, unite: g }
      - { id: sucre, nom: sucre, detail: 2 pots, quantite: 200, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: farine-de-ble, nom: farine de blé, detail: 3 pots, quantite: 210, unite: g }
      - { id: levure-chimique, nom: levure chimique, quantite: 2, unite: c_cafe, regle: exact }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: un demi-pot, quantite: 60, unite: ml }
      - { id: vanille, nom: extrait de vanille, quantite: 1, unite: c_cafe }

temps:
  - titre: La pâte
    duree_min: 10
    etapes:
      - texte: Fouetter {yaourt} et {sucre} dans le saladier, jusqu’à ce que le mélange soit lisse.
        duree_min: 2
      - texte: Ajouter {oeuf} et {vanille}, jusqu’à ce que la pâte pâlisse un peu.
        duree_min: 2
      - texte: Ajouter {farine-de-ble}, {levure-chimique} et {sel}, jusqu’à ce qu’il n’y ait plus de grumeaux.
        duree_min: 3
      - texte: Verser {huile-neutre} et mélanger, jusqu’à ce que la pâte brille.
        duree_min: 1
  - titre: La cuisson
    duree_min: 45
    etapes:
      - texte: Verser dans le moule beurré et cuire au four à 180 °C, jusqu’à ce que la lame d’un couteau ressorte sèche.
        duree_min: 35
      - texte: Laisser tiédir avant de démouler, jusqu’à ce que les bords se détachent.
        duree_min: 10

conservation:
  - 4 jours à température ambiante, sous un torchon ou dans une boîte.
  - 2 mois au congélateur, en tranches.

si_ca_rate:
  - probleme: Le gâteau est lourd.
    solution: "La pâte a été trop battue après la farine : mélangez juste assez pour effacer les grumeaux."
  - probleme: Le dessus brunit trop vite.
    solution: Couvrez d’une feuille de papier cuisson après 25 min.

remplacer:
  - de: huile neutre
    vers: beurre fondu
    ratio: "60 ml pour 60 g"
    effet: Plus de goût, un peu moins moelleux le lendemain. Contient du lait.
  - de: yaourt nature
    vers: yaourt de soja nature
    ratio: "1:1"
    effet: Sans lait. Contient du soja.

variantes:
  - nom: Au citron
    texte: Ajoutez le zeste d’un citron et 2 c. à soupe de jus.
  - nom: Aux pommes
    texte: Enfoncez deux pommes en lamelles dans la pâte et ajoutez 10 min de cuisson.

conseils:
  - "Les mesures : 1 pot de yaourt vide contient environ 125 ml, soit 100 g de sucre ou 70 g de farine."

sources:
  - titre: Gâteau au yaourt
    auteur: Danone France
    url: https://www.danone.com/fr/fr/recettes/recette/gateau-au-yaourt.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Gâteau au yaourt : la recette incontournable"
    auteur: Célia Papaïx, Demotivateur Food
    url: https://www.demotivateur.fr/food/gateau-au-yaourt-38300
    niveau: B
    consulte_le: 2026-12-25
---

Son secret tient au petit pot de yaourt, qui sert de mesure pour tout le reste. C’est pour cela qu’on le prépare souvent à l’école maternelle en France, sans balance.

Les sources s’accordent sur 1 pot de yaourt, 3 de farine, un demi d’huile, 3 œufs et un four à 180 °C. Pour le sucre, l’une met un pot et l’autre deux : cette fiche en met deux, et un pot et demi suffit si vous l’aimez moins sucré.
