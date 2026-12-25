---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tiramisu
langue: fr
titre: Tiramisu
nom_origine:
  texte: tiramisù
  langue: it
region: mediterranee
origine: [Italie, Vénétie]
type: dessert
statut: brouillon
accroche: Des biscuits trempés dans le café, une crème légère au mascarpone et un voile de cacao, sans cuisson.
portions: 8
preparation_min: 30
cuisson_min: 0
niveau: facile
prix: 2
materiel: [plat de 20 × 30 cm, deux saladiers, batteur électrique, spatule souple]
mots_cles: [tiramisu, mascarpone, café, dessert, sans cuisson]

ingredients:
  - groupe: Le café
    liste:
      - { id: cafe, nom: café fort, detail: "sans sucre, refroidi", quantite: 30, unite: cl }
      - { id: biscuit-cuillere, nom: biscuits à la cuillère, quantite: 250, unite: g }
  - groupe: La crème
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, detail: extra-frais, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: sucre, nom: sucre, quantite: 100, unite: g }
      - { id: mascarpone, nom: mascarpone, detail: bien froid, quantite: 500, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }
  - groupe: Le dessus
    liste:
      - { id: cacao, nom: cacao en poudre non sucré, quantite: 2, unite: c_soupe }

temps:
  - titre: La crème
    duree_min: 15
    etapes:
      - texte: Séparer {oeuf}, puis monter les blancs avec {sel}, jusqu’à ce que des pointes fermes se forment.
        duree_min: 3
      - texte: Fouetter les jaunes avec {sucre} dans l’autre saladier, jusqu’à ce que le mélange blanchisse et mousse.
        duree_min: 4
      - texte: Ajouter {mascarpone} en fouettant, jusqu’à ce que la crème soit lisse.
        duree_min: 2
      - texte: Incorporer les blancs en trois fois, en soulevant la masse, jusqu’à ce que la crème soit légère.
        duree_min: 3
  - titre: Le montage
    duree_min: 255
    etapes:
      - texte: Tremper la moitié de {biscuit-cuillere} dans {cafe}, une seconde par face, et tapisser le plat.
        duree_min: 4
      - texte: Étaler la moitié de la crème, jusqu’à ce que les biscuits soient couverts.
        duree_min: 2
      - texte: Recommencer avec le reste des biscuits et de la crème.
        duree_min: 5
      - texte: Couvrir et laisser au réfrigérateur, jusqu’à ce que la crème soit prise.
        duree_min: 240
      - texte: Poudrer avec {cacao} au moment de servir.
        duree_min: 1

conservation:
  - 24 h au réfrigérateur, couvert, car les œufs sont crus.

si_ca_rate:
  - probleme: La crème est liquide.
    solution: "Le mascarpone était trop chaud ou trop battu. Laissez une nuit au réfrigérateur : elle se raffermit souvent."
  - probleme: Le fond baigne dans le café.
    solution: "Trempez les biscuits une seconde, pas plus : ils continuent à boire dans le plat."

remplacer:
  - de: œufs crus
    vers: crème liquide entière montée
    ratio: "4 œufs pour 30 cl"
    effet: Sans œuf dans la crème, plus riche. Les biscuits, eux, en contiennent.
  - de: café fort
    vers: chocolat chaud peu sucré
    ratio: "1:1"
    effet: Version pour les enfants, sans caféine ajoutée.

variantes:
  - nom: Avec alcool
    texte: 2 c. à soupe de marsala ou d’amaretto dans le café. L’amaretto peut contenir des fruits à coque.
  - nom: Aux fraises
    texte: Remplacez le café par un coulis de fraises et le cacao par des fraises en tranches.

conseils:
  - "Les œufs restent crus : ce dessert est déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles."

sources:
  - titre: Tiramisù, la ricetta originale
    auteur: Dissapore
    url: https://www.dissapore.com/ricette/tiramisu/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Come preparare il tiramisù classico, la ricetta originale
    auteur: Stefania Leo, Sky TG24
    url: https://tg24.sky.it/lifestyle/ricette/ricetta-tiramisu-mascarpone
    niveau: B
    consulte_le: 2026-12-25
---

Dessert récent, il s’est répandu dans les années 1980. Trévise, en Vénétie, et le Frioul voisin s’en disputent la naissance ; le lien souvent cité avec les Médicis de Sienne n’est pas établi.

Les sources s’accordent sur le mascarpone, les œufs, le sucre, les biscuits et le café, sans alcool. Cette fiche met un peu moins de mascarpone, pour une crème plus légère.
