---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: koshari
langue: fr
titre: Koshari
nom_origine:
  texte: كشري
  transcription: kušarī
  langue: ar
region: moyen-orient
origine: [Égypte, Le Caire]
type: plat
statut: brouillon
accroche: Riz, lentilles, macaronis et pois chiches, sous une sauce tomate au vinaigre et des oignons croustillants.
portions: 6
preparation_min: 30
cuisson_min: 70
niveau: moyen
prix: 1
materiel: [grande casserole, casserole, grande poêle, écumoire]
mots_cles: [koshari, koshary, Égypte, lentilles, riz, macaroni, végan, plat complet, street food]

ingredients:
  - groupe: Les oignons
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: en fines rondelles, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: farine-de-ble, nom: farine de blé, quantite: 2, unite: c_soupe }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 20, unite: cl }
  - groupe: La base
    liste:
      - { id: lentilles-brunes, nom: lentilles brunes ou vertes, quantite: 200, unite: g }
      - { id: eau, nom: eau, quantite: 1.2, unite: l }
      - { id: riz, nom: riz blanc, quantite: 250, unite: g }
      - { id: macaroni, nom: macaronis, quantite: 200, unite: g }
      - { id: pois-chiche, nom: pois chiches cuits, quantite: 240, unite: g }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: cumin, nom: cumin en poudre, quantite: 1, unite: c_cafe }
  - groupe: La sauce
    liste:
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomates concassées en boîte, quantite: 800, unite: g }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: vinaigre, nom: vinaigre de vin, quantite: 3, unite: c_soupe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 1, unite: c_cafe }
      - { id: piment-de-cayenne, nom: piment de Cayenne, quantite: 0.5, unite: c_cafe, regle: a_gouter }

temps:
  - titre: Les oignons
    duree_min: 25
    etapes:
      - texte: Mélanger {oignon} et {farine-de-ble}, jusqu’à ce que les rondelles soient enrobées.
        duree_min: 5
      - texte: Frire en deux fois dans {huile-neutre}, jusqu’à ce que les oignons soient brun doré et croustillants.
        duree_min: 18
        note: garder l’huile
  - titre: La sauce
    duree_min: 25
    etapes:
      - texte: Chauffer {ail} dans un peu de l’huile des oignons, jusqu’à ce que l’ail blondisse.
        duree_min: 1
      - texte: Ajouter {tomate}, {concentre-de-tomate}, {vinaigre}, {coriandre-en-poudre} et {piment-de-cayenne}, puis mijoter, jusqu’à ce que la sauce nappe la cuillère.
        duree_min: 20
  - titre: La base
    duree_min: 45
    etapes:
      - texte: Cuire {lentilles-brunes} dans {eau}, jusqu’à ce qu’elles soient presque tendres.
        duree_min: 15
      - texte: Ajouter {riz}, {sel} et {cumin}, couvrir et cuire à feu doux, jusqu’à ce que l’eau soit absorbée.
        duree_min: 15
      - texte: Cuire {macaroni} à part dans l’eau salée, jusqu’à ce que les pâtes soient tendres.
        duree_min: 9
      - texte: "Servir en couches : riz et lentilles, macaronis, {pois-chiche}, sauce, puis oignons."
        duree_min: 3

conservation:
  - 1 jour au réfrigérateur, oignons à part, au sec.
  - Refroidissez le riz en moins de 1 h et mettez-le vite au frais.
  - Pour réchauffer, 5 min à la poêle avec un peu d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: Le riz et les lentilles collent.
    solution: "Rincez le riz, et n’écrasez rien en remuant : une fourchette suffit."
  - probleme: Les oignons sont mous.
    solution: Coupez-les très fin et étalez-les sur du papier dès la sortie de l’huile.

remplacer:
  - de: macaronis
    vers: vermicelles de riz ou quinoa
    ratio: "1:1"
    effet: "Moins de blé : prenez aussi de la fécule pour les oignons."
  - de: oignons frits maison
    vers: oignons frits tout prêts
    ratio: "4 oignons pour 100 g"
    effet: Gain de 25 min. Contiennent souvent du blé.

variantes:
  - nom: La daqqa
    texte: Mélangez 3 gousses d’ail, 4 c. à soupe de vinaigre, 1 c. à café de cumin et 10 cl d’eau, à verser à table.

conseils:
  - Lancez la sauce et les lentilles ensemble pour gagner du temps.

sources:
  - titre: Koshari, everyday dish and practices associated with it
    auteur: Unesco
    url: https://ich.unesco.org/en/RL/koshari-everyday-dish-and-associated-practices-02278
    niveau: A
    consulte_le: 2026-12-25
  - titre: Koshari (Egyptian Lentils, Pasta, and Rice)
    auteur: Michael Mina, Saveur
    url: https://www.saveur.com/recipes/egyptian-koshari/
    niveau: A
    consulte_le: 2026-12-25
  - titre: The Layered History of Koshary
    auteur: Mariam Ehab, Smithsonian Magazine
    url: https://www.smithsonianmag.com/travel/the-layered-history-of-koshary-egypts-most-beloved-street-food-180988262/
    niveau: A
    consulte_le: 2026-12-25
---

L’Unesco a inscrit le koshari au patrimoine immatériel en 2025. Un voyageur anglais décrit déjà du riz, des lentilles et des oignons à Suez vers 1855. Les pâtes sont arrivées bien plus tard, au milieu du XXe siècle, quand le riz coûtait cher.

Son lien avec le khichdi indien reste discuté. Les sources s’accordent sur le riz, les lentilles, les pâtes et les oignons frits ; cette fiche suit le chef Michael Mina pour la sauce au vinaigre, en plus simple.
