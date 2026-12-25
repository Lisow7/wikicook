---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pasteis-de-nata
langue: fr
titre: Pastéis de nata
nom_origine:
  texte: Pastéis de nata
  langue: pt
region: mediterranee
origine: [Portugal, Lisbonne]
type: dessert
statut: brouillon
accroche: Douze petites tartes feuilletées, à la crème tremblante et tachée de brun.
portions: 6
preparation_min: 35
cuisson_min: 30
niveau: moyen
prix: 1
materiel: [moule à 12 muffins, casserole, petite casserole, fouet, thermomètre de cuisine]
mots_cles: [pastel de nata, pasteis de nata, Portugal, tartelettes, dessert, flan, cannelle, goûter]

ingredients:
  - groupe: La pâte
    liste:
      - { id: pate-feuilletee, nom: pâte feuilletée pur beurre, quantite: 320, unite: g }
      - { id: beurre, nom: beurre, detail: mou, quantite: 15, unite: g }
  - groupe: Le sirop
    liste:
      - { id: sucre, nom: sucre, quantite: 200, unite: g }
      - { id: eau, nom: eau, quantite: 8, unite: cl }
  - groupe: La crème
    liste:
      - { id: lait, nom: lait entier, quantite: 35, unite: cl }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: cannelle-baton, lexique: cannelle, nom: bâton de cannelle, pluriel: bâtons de cannelle, quantite: 1, unite: piece }
      - { id: farine-de-ble, nom: farine de blé, quantite: 35, unite: g }
      - { id: oeuf, nom: jaune d’œuf, pluriel: jaunes d’œufs, quantite: 5, unite: piece }
  - groupe: Le service
    liste:
      - { id: cannelle, nom: cannelle en poudre, quantite: 0.5, unite: c_cafe }

temps:
  - titre: La crème
    duree_min: 25
    etapes:
      - texte: Infuser le zeste de {citron} et {cannelle-baton} dans la moitié du lait chaud, à couvert.
        duree_min: 8
      - texte: Bouillir {sucre} et {eau} sans remuer, jusqu’à ce que le sirop atteigne 108 °C.
        duree_min: 5
      - texte: Délayer {farine-de-ble} dans le reste {lait}, ajouter le lait infusé et cuire en fouettant, jusqu’à ce que la crème épaississe.
        duree_min: 5
        note: après avoir retiré zeste et cannelle
      - texte: Verser le sirop en filet, puis {oeuf} hors du feu, jusqu’à ce que la crème soit lisse.
        duree_min: 5
  - titre: Les fonds
    duree_min: 20
    etapes:
      - texte: Rouler {pate-feuilletee} en boudin serré et couper douze tronçons.
        duree_min: 5
      - texte: Poser chaque tronçon debout dans le moule graissé avec {beurre} et étaler du pouce mouillé, jusqu’à ce que la pâte dépasse un peu du bord.
        duree_min: 12
  - titre: La cuisson
    duree_min: 20
    etapes:
      - texte: Remplir aux trois quarts et cuire en haut du four à 250 °C, jusqu’à ce que le dessus se tache de brun.
        duree_min: 15
      - texte: Laisser tiédir et poudrer avec {cannelle}.
        duree_min: 5

conservation:
  - 1 jour dans une boîte, au frais ; meilleurs le jour même.
  - 1 mois au congélateur, cuits.
  - "Pour réchauffer, 5 min au four à 200 °C : la pâte redevient croustillante."

si_ca_rate:
  - probleme: Le dessus reste jaune.
    solution: "Le four n’est pas assez chaud : préchauffez-le 30 min au maximum et cuisez tout en haut."
  - probleme: La pâte est molle dessous.
    solution: Étalez le fond très fin et posez le moule sur une plaque déjà brûlante.

remplacer:
  - de: lait
    vers: lait d’avoine nature
    ratio: "1:1"
    effet: Crème un peu plus grise. La pâte au beurre contient encore du lait, et l’avoine du gluten.
  - de: farine
    vers: fécule de maïs
    ratio: "35 g pour 25 g"
    effet: Crème plus brillante.

variantes:
  - nom: Sans moule à muffins
    texte: "Des moules à tartelettes hauts font l’affaire : comptez 3 min de plus."

conseils:
  - "Le sirop à 108 °C brûle fort : versez lentement, loin des enfants."
  - Servez tièdes, avec un café.

sources:
  - titre: Portuguese custard tarts (pastéis de nata)
    auteur: Delicious Magazine
    url: https://deliciousmagazine.co.uk/?p=19731
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pastéis de nata caseiros
    auteur: Teleculinária
    url: https://teleculinaria.pt/receitas/pasteis-de-nata-caseiros
    niveau: B
    consulte_le: 2026-12-25
  - titre: Only a few people in the world know how to make this Portuguese pastry
    auteur: Emma Jacobs, GBH
    url: https://www.wgbh.org/news/national/2016-05-02/only-a-few-people-in-the-world-know-how-to-make-this-portuguese-pastry
    niveau: B
    consulte_le: 2026-12-25
---

La recette viendrait des moines des Jerónimos, à Belém. La même boutique les vend depuis 1837 et garde sa formule secrète, d’où le nom général de « pastéis de nata » pour tous les autres.

Les sources s’accordent sur un sirop versé dans une crème épaissie à la farine, et sur un four à 250 °C. L’une cuit 15 min, l’autre 25 min avec des œufs entiers en plus.
