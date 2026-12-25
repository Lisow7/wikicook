---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: souvlaki
langue: fr
titre: Souvlaki de porc
nom_origine:
  texte: Σουβλάκι
  transcription: souvláki
  langue: el
region: mediterranee
origine: [Grèce]
type: plat
statut: brouillon
accroche: Des brochettes de porc au citron et à l’origan, servies dans un pain pita avec du tzatziki.
portions: 4
preparation_min: 30
cuisson_min: 12
niveau: facile
prix: 2
materiel: [saladier, huit brochettes, gril ou poêle en fonte]
mots_cles: [souvlaki, Grèce, brochettes, porc, barbecue, grillade, pita, été]

ingredients:
  - groupe: Les brochettes
    liste:
      - { id: porc, nom: échine de porc, detail: en dés de 3 cm, quantite: 800, unite: g }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 4, unite: c_soupe }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: origan, nom: origan séché, quantite: 1, unite: c_soupe }
      - { id: paprika, nom: paprika doux, quantite: 1, unite: c_cafe }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
  - groupe: Le service
    liste:
      - { id: pain-pita, nom: pain pita, pluriel: pains pita, quantite: 4, unite: piece }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en rondelles, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: oignon, nom: oignon rouge, pluriel: oignons rouges, detail: en fines lamelles, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tzatziki, lexique: yaourt, nom: yaourt grec, quantite: 200, unite: g }
      - { id: concombre, nom: concombre, pluriel: concombres, detail: râpé et pressé, quantite: 0.5, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La marinade
    duree_min: 130
    etapes:
      - texte: Mélanger {porc}, {huile-d-olive}, le jus de {citron}, {ail}, {origan}, {paprika} et {poivre-noir}, jusqu’à ce que la viande soit enrobée.
        duree_min: 10
      - texte: Laisser mariner au réfrigérateur, une nuit au plus.
        duree_min: 120
  - titre: La cuisson et le service
    duree_min: 25
    etapes:
      - texte: Enfiler la viande sur les brochettes et saler avec {sel}.
        duree_min: 5
      - texte: Griller à feu vif en tournant, jusqu’à ce que la viande soit bien dorée et cuite à cœur.
        duree_min: 12
      - texte: Mélanger {tzatziki} et {concombre} avec une pincée de sel.
        duree_min: 3
      - texte: Réchauffer {pain-pita} sur le gril, jusqu’à ce que le pain soit souple.
        duree_min: 2
      - texte: Garnir avec la viande, {tomate}, {oignon} et la sauce au yaourt.
        duree_min: 3

conservation:
  - 3 jours au réfrigérateur, la viande cuite à part.
  - 3 mois au congélateur, la viande crue dans sa marinade.
  - Pour réchauffer, 5 min à la poêle avec un filet d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: La viande est sèche.
    solution: Prenez de l’échine, plus grasse que le filet, et ne coupez pas les dés trop petits.
  - probleme: Les brochettes en bois brûlent.
    solution: Trempez-les 30 min dans l’eau avant.

remplacer:
  - de: porc
    vers: hauts de cuisse de poulet ou agneau
    ratio: "1:1"
    effet: "Poulet : 15 min, bien cuit à cœur."
  - de: porc
    vers: halloumi et courgettes
    ratio: "1:1"
    effet: Version sans viande, 6 min sur le gril. Contient du lait.
  - de: yaourt
    vers: tahini, citron et eau
    ratio: "200 g pour 80 g"
    effet: Sans lait. Contient du sésame.

variantes:
  - nom: À l’assiette
    texte: Avec du riz ou des frites, une salade grecque et des quartiers de citron.

conseils:
  - "Salez juste avant de griller : le sel dans la marinade fait sortir le jus."

sources:
  - titre: Pork Souvlaki
    auteur: Marilena Leavitt, The Mediterranean Dish
    url: https://www.themediterraneandish.com/pork-souvlaki
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pork souvlaki with skordalia
    auteur: Lyndey Milan, SBS Food
    url: https://www.sbs.com.au/food/recipe/pork-souvlaki-with-skordalia/thhmiqlp4
    niveau: B
    consulte_le: 2026-12-25
---

Le nom vient de « souvla », la broche. Cuire de petits morceaux de viande sur des piques remonte à la Grèce antique.

Les sources s’accordent sur l’huile d’olive, l’origan et deux heures de marinade. L’une prend du filet et du vinaigre, l’autre de l’échine : cette fiche suit la seconde, plus tendre, avec du citron.
