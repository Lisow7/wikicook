---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: kofte
langue: fr
titre: Köfte grillées
nom_origine:
  texte: Izgara köfte
  langue: tr
region: moyen-orient
origine: [Turquie]
type: plat
statut: brouillon
accroche: Des galettes de viande au persil, au cumin et à l’oignon, grillées et juteuses.
portions: 4
preparation_min: 25
cuisson_min: 15
niveau: facile
prix: 2
materiel: [saladier, râpe, poêle-gril ou barbecue]
mots_cles: [köfte, kefta, boulettes, Turquie, grillade, agneau, barbecue]

ingredients:
  - groupe: Les köfte
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: râpé, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 300, unite: g }
      - { id: agneau-hache, nom: agneau haché, quantite: 300, unite: g }
      - { id: chapelure, nom: chapelure, quantite: 40, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: persil-plat, nom: persil plat, detail: ciselé, quantite: 20, unite: g }
      - { id: cumin, nom: cumin en poudre, quantite: 1.5, unite: c_cafe }
      - { id: paprika, nom: paprika doux, quantite: 1, unite: c_cafe }
      - { id: piment-en-poudre, lexique: piment-rouge-seche, nom: piment doux en flocons (pul biber), quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
  - groupe: Le service
    liste:
      - { id: yaourt, nom: yaourt nature entier, quantite: 200, unite: g }
      - { id: pain, nom: pain pita, pluriel: pains pitas, quantite: 4, unite: piece }

temps:
  - titre: La viande
    duree_min: 85
    etapes:
      - texte: Presser {oignon} dans la main au-dessus de l’évier, jusqu’à ce que le jus ne coule plus.
        duree_min: 3
      - texte: Pétrir l’oignon, {boeuf-hache}, {agneau-hache}, {chapelure}, {oeuf}, {ail}, {persil-plat}, {cumin}, {paprika}, {piment-en-poudre}, {sel} et {poivre-noir}, jusqu’à ce que la viande soit collante.
        duree_min: 7
      - texte: Former douze galettes ovales, épaisses d’un doigt, avec les mains mouillées.
        duree_min: 10
      - texte: Laisser reposer au réfrigérateur, jusqu’à ce que les galettes soient fermes.
        duree_min: 60
  - titre: La cuisson
    duree_min: 15
    etapes:
      - texte: Griller les galettes dans la poêle très chaude avec {huile-neutre}, jusqu’à ce que des marques brunes apparaissent.
        duree_min: 5
      - texte: Retourner, jusqu’à ce que le centre ne soit plus rose et que le jus soit clair.
        duree_min: 5
        note: "avec une sonde : 71 °C au centre"
      - texte: Servir avec {yaourt} et {pain}.
        duree_min: 2

conservation:
  - 3 jours au réfrigérateur, cuites.
  - 3 mois au congélateur, crues, séparées par du papier.
  - Pour réchauffer, 5 min à la poêle, à couvert, avec une cuillère d’eau.

si_ca_rate:
  - probleme: Les köfte se cassent sur le gril.
    solution: Pétrissez plus longtemps, pressez mieux l’oignon et ne les retournez qu’une fois.
  - probleme: Elles sont sèches.
    solution: "La viande était trop maigre : visez 20 % de gras."

remplacer:
  - de: agneau haché
    vers: bœuf haché
    ratio: "1:1"
    effet: Goût plus doux.
  - de: viande hachée
    vers: lentilles corail et boulgour cuits
    ratio: "1:1"
    effet: "Version sans viande, connue en Turquie : mercimek köftesi, servies froides. Contient du gluten."
  - de: chapelure
    vers: pain rassis trempé et pressé
    ratio: "1:1"
    effet: Plus moelleux.

variantes:
  - nom: En brochettes
    texte: "Moulez la viande en long autour de piques plates : 8 min de cuisson en tournant."

conseils:
  - Servez avec une salade de tomates, d’oignon et de persil.

sources:
  - titre: Grilled lamb kofta (Izgara köfte)
    auteur: Ayla Clulee, Cooking Gorgeous
    url: https://cookingorgeous.com/blog/grilled-lamb-kofta-izgara-kofte/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Grilled kofte (izgara köfte)
    auteur: Meliz Berg, Olive
    url: https://www.olivemagazine.com/recipes/meat-and-poultry/grilled-kofte-izgara-kofte/
    niveau: B
    consulte_le: 2026-12-25
---

Le mot viendrait du persan. Des boulettes de ce genre figurent déjà dans les livres de cuisine arabes du Moyen Âge, et chaque pays, des Balkans à l’Inde, a les siennes.

Les sources s’accordent sur l’oignon râpé, le persil, un long pétrissage et un repos au frais. La recette turque ajoute de la chapelure et un œuf ; celle de Chypre s’en passe et met de la pâte de poivron.
