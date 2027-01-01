---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: paella-valenciana
langue: fr
titre: Paella valencienne
nom_origine:
  texte: paella valenciana
  langue: es
region: mediterranee
origine: [Espagne, Valence]
type: plat
statut: brouillon
accroche: Le riz de Valence au poulet, au lapin et aux haricots, avec sa croûte dorée au fond.
portions: 6
preparation_min: 30
cuisson_min: 75
niveau: difficile
prix: 3
materiel: [poêle à paella de 40 cm, râpe]
mots_cles: [paella, riz, Espagne, Valence, poulet, lapin, safran]

ingredients:
  - groupe: La viande et les légumes
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 6, unite: c_soupe }
      - { id: poulet, nom: poulet, detail: "en petits morceaux, avec les os", quantite: 500, unite: g }
      - { id: lapin, nom: lapin, detail: "en petits morceaux, avec les os", quantite: 500, unite: g }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: haricot-vert, nom: haricots plats, detail: en tronçons, quantite: 250, unite: g }
      - { id: haricot-blanc, nom: gros haricots blancs cuits, detail: garrofó si possible, quantite: 200, unite: g }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: paprika, nom: paprika doux, quantite: 1, unite: c_cafe }
  - groupe: Le riz
    liste:
      - { id: eau, nom: eau, quantite: 1.6, unite: l }
      - { id: safran, nom: safran, quantite: 2, unite: pincee }
      - { id: riz, nom: riz rond bomba, quantite: 450, unite: g }
      - { id: romarin, nom: branche de romarin, pluriel: branches de romarin, quantite: 1, unite: piece }

temps:
  - titre: La viande et les légumes
    duree_min: 35
    etapes:
      - texte: Dorer {poulet} et {lapin} avec {huile-d-olive} et {sel}, à feu moyen, jusqu’à ce que tous les côtés soient bruns.
        duree_min: 15
      - texte: Pousser la viande sur les bords et faire revenir {haricot-vert} au centre, jusqu’à ce que les haricots soient un peu dorés.
        duree_min: 6
      - texte: Ajouter {tomate}, jusqu’à ce que la pulpe soit sombre et presque sèche.
        duree_min: 5
      - texte: Mélanger {paprika} hors du feu, quelques secondes seulement.
        duree_min: 1
        note: il brûle vite
  - titre: Le bouillon
    duree_min: 32
    etapes:
      - texte: Verser {eau}, ajouter {haricot-blanc} et {safran}, puis mijoter, jusqu’à ce que la viande soit tendre.
        duree_min: 30
        note: "goûter le sel ici · avec une sonde : 74 °C au plus épais"
  - titre: Le riz
    duree_min: 25
    etapes:
      - texte: Répartir {riz} en pluie sur toute la surface, puis ne plus remuer.
        duree_min: 1
      - texte: Cuire à feu vif, jusqu’à ce que le riz affleure à la surface.
        duree_min: 10
      - texte: Poser {romarin} et finir à feu doux, jusqu’à ce que le bouillon soit absorbé et que le fond grésille.
        duree_min: 8
      - texte: Retirer du feu, ôter le romarin et couvrir d’un torchon, jusqu’à ce que les grains se détachent.
        duree_min: 5

conservation:
  - 1 jour au réfrigérateur, refroidie en moins d’une heure.
  - Pour réchauffer, 5 min à la poêle avec un filet d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: Le riz est collant.
    solution: Il a été remué. On n’y touche plus dès qu’il est réparti.
  - probleme: Le riz est dur et il n’y a plus d’eau.
    solution: Ajoutez une louche d’eau bouillante, couvrez de papier cuisson et prolongez 4 min.

remplacer:
  - de: lapin
    vers: poulet
    ratio: "1:1"
    effet: La version la plus simple, un peu moins parfumée.
  - de: riz bomba
    vers: riz rond arborio ou carnaroli
    ratio: "1:1"
    effet: "Boit moins : enlevez 20 cl d’eau."
  - de: haricots plats
    vers: haricots verts
    ratio: "1:1"
    effet: Plus fins, même temps de cuisson.

variantes:
  - nom: Paella de la mer
    texte: Un autre plat, au riz, au bouillon de poisson et aux fruits de mer, sans viande ni haricots.

conseils:
  - "La croûte du fond, le « socarrat », se cherche à l’oreille : dès que ça grésille, comptez une minute."

sources:
  - titre: "La paella valenciana : el ritual de nuestra tierra"
    auteur: Visit València
    url: https://www.visitvalencia.com/que-hacer-valencia/gastronomia/que-comer-valencia/receta-paella-valenciana
    niveau: A
    consulte_le: 2026-12-25
  - titre: Paella valenciana
    auteur: Real Academia de Gastronomía
    url: https://realacademiadegastronomia.com/recetas/paella-valenciana/
    niveau: A
    consulte_le: 2026-12-25
---

La paella vient de la région de Valence, où on la cuit encore le dimanche, au feu de bois. Le mot désigne d’abord la poêle, large et plate.

Les sources valenciennes s’accordent : poulet, lapin, haricots plats, garrofó, tomate, paprika, safran et riz rond. Ni chorizo ni fruits de mer. Les escargots, le romarin et l’artichaut changent selon les familles.
