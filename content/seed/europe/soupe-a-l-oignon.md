---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: soupe-a-l-oignon
langue: fr
titre: Soupe à l’oignon gratinée
region: europe
origine: [France, Paris]
type: entree
statut: brouillon
accroche: Des oignons fondus longuement jusqu’au brun doré, un bouillon, du pain et un couvercle de fromage gratiné.
portions: 4
preparation_min: 15
cuisson_min: 70
niveau: facile
prix: 1
materiel: [faitout, cuillère en bois, bols allant au four, plaque du four]
mots_cles: [soupe, oignon, gratinée, Les Halles, hiver]

ingredients:
  - groupe: La soupe
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés finement, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: beurre, nom: beurre, quantite: 50, unite: g }
      - { id: farine-de-ble, nom: farine de blé, quantite: 2, unite: c_soupe }
      - { id: bouillon, nom: bouillon de bœuf ou de volaille, quantite: 1.5, unite: l }
      - { id: bouquet-garni, nom: bouquet garni, pluriel: bouquets garnis, quantite: 1, unite: piece }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Le gratiné
    liste:
      - { id: pain, nom: baguette rassise, detail: en tranches, quantite: 150, unite: g }
      - { id: gruyere, nom: gruyère ou emmental râpé, quantite: 150, unite: g }

temps:
  - titre: Les oignons
    duree_min: 35
    etapes:
      - texte: Fondre {beurre} dans le faitout à feu doux, puis y verser {oignon}, jusqu’à ce qu’ils soient enrobés de beurre.
        duree_min: 2
      - texte: Cuire à feu doux en remuant souvent, jusqu’à ce que les oignons soient fondants et d’un brun doré uniforme.
        duree_min: 30
        note: c’est leur couleur qui fait le goût de la soupe
      - texte: Saupoudrer de {farine-de-ble} et remuer, jusqu’à ce que la farine ne se voie plus.
        duree_min: 2
  - titre: Le bouillon
    duree_min: 30
    etapes:
      - texte: Verser {bouillon} petit à petit en remuant, puis ajouter {bouquet-garni}, jusqu’à ce que la soupe frémisse.
        duree_min: 5
      - texte: Laisser mijoter à petits bouillons, puis retirer le bouquet garni et assaisonner avec {sel} et {poivre-noir}, jusqu’à ce que la soupe ait un goût rond.
        duree_min: 25
  - titre: Le gratiné
    duree_min: 10
    etapes:
      - texte: Allumer le gril du four. Si la baguette est fraîche, griller {pain} quelques minutes, jusqu’à ce que les tranches soient sèches.
        duree_min: 3
      - texte: Répartir la soupe dans les bols posés sur la plaque, puis poser les tranches de pain à la surface et couvrir de {gruyere}.
        duree_min: 2
      - texte: Passer sous le gril, jusqu’à ce que le fromage bouillonne et dore. Servir aussitôt, les bols sont brûlants.
        duree_min: 4

conservation:
  - La soupe (sans pain ni fromage) se garde 3 jours au réfrigérateur et 3 mois au congélateur.
  - Gratinez au moment de servir, sur une soupe bien chaude.

si_ca_rate:
  - probleme: Les oignons brûlent par endroits au lieu de dorer.
    solution: Le feu est trop fort. Baissez, ajoutez une cuillère d’eau et grattez le fond, puis continuez doucement.
  - probleme: La soupe est fade.
    solution: Les oignons n’ont pas assez coloré, ou le bouillon est léger. Salez, poivrez, et laissez réduire quelques minutes.
  - probleme: Le pain coule au fond du bol.
    solution: Il était trop frais. Grillez-le bien avant de le poser sur la soupe.

remplacer:
  - de: bouillon de bœuf ou de volaille
    vers: bouillon de légumes
    ratio: "1:1"
    effet: Version végétarienne, un peu moins profonde. Vérifiez que le fromage est fait sans présure animale.
  - de: gruyère ou emmental
    vers: comté râpé
    ratio: "1:1"
    effet: Goût plus fruité, gratiné aussi fondant.

variantes:
  - nom: Au vin
    texte: Certaines recettes ajoutent un verre de vin blanc sec ou un trait de porto avec le bouillon.
  - nom: Lyonnaise
    texte: Lyon revendique aussi cette soupe. On y lie parfois le bouillon au dernier moment avec un jaune d’œuf battu.

conseils:
  - Les bols et la soupe sont très chauds au sortir du four. Servez-les sur une assiette, et prévenez les enfants.

sources:
  - titre: La vraie recette de la soupe à l’oignon gratinée
    auteur: Slate.fr
    url: https://www.slate.fr/story/154499/vraie-recette-soupe-oignon
    niveau: B
    consulte_le: 2026-12-17
  - titre: "Recette : soupe à l’oignon"
    auteur: RTBF Tendance, avec l’AFP
    url: https://www.rtbf.be/article/recette-soupe-a-l-oignon-10040548
    niveau: B
    consulte_le: 2026-12-17
---

La soupe à l’oignon est connue depuis longtemps : un pamphlet contre Mazarin la cite dès 1649, et La Varenne donne un potage à l’oignon dans son livre de cuisine de 1651. Elle est devenue à la fin du XIXe siècle la soupe des nuits des Halles de Paris, servie aux travailleurs du marché et aux fêtards. Lyon la revendique aussi.

Les sources s’accordent sur la base : oignons cuits au beurre, un peu de farine, un bouillon, du pain et du fromage gratiné. Elles divergent sur la couleur des oignons ; cette fiche retient une cuisson longue jusqu’au brun doré, qui donne à la soupe sa profondeur.
