---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: empanadas-argentines
langue: fr
titre: Empanadas argentines au bœuf
nom_origine:
  texte: Empanadas criollas de carne
  langue: es
region: ameriques
origine: [Argentine]
type: entree
statut: brouillon
accroche: Des chaussons dorés au four, garnis de bœuf au couteau, d’oignon, d’olives et d’œuf dur.
portions: 6
preparation_min: 60
cuisson_min: 45
niveau: moyen
prix: 2
materiel: [saladier, rouleau à pâtisserie, poêle, plaque de four, pinceau]
mots_cles: [empanadas, Argentine, bœuf, chaussons, four, apéritif, fête]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 500, unite: g }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: saindoux, nom: saindoux, detail: fondu, quantite: 100, unite: g }
      - { id: eau, nom: eau, detail: tiède, quantite: 20, unite: cl }
  - groupe: La farce
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 2, unite: piece }
      - { id: saindoux-farce, lexique: saindoux, nom: saindoux, quantite: 40, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: cumin, nom: cumin en poudre, quantite: 2, unite: c_cafe }
      - { id: paprika, nom: paprika doux, quantite: 2, unite: c_cafe }
      - { id: piment-en-poudre, lexique: piment-rouge-seche, nom: piment en flocons, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: boeuf, nom: rumsteck, detail: en dés de 5 mm, quantite: 500, unite: g }
      - { id: sel-farce, lexique: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: en rondelles, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: olive-verte, nom: olives vertes dénoyautées, detail: en rondelles, quantite: 60, unite: g }
  - groupe: La dorure
    liste:
      - { id: oeuf-dorure, lexique: oeuf, nom: œuf, pluriel: œufs, detail: battu, quantite: 1, unite: piece }

temps:
  - titre: La pâte
    duree_min: 45
    etapes:
      - texte: Mélanger {farine-de-ble}, {sel}, {saindoux} et {eau}, puis pétrir, jusqu’à ce que la pâte soit lisse et souple.
        duree_min: 10
      - texte: Laisser reposer sous un torchon.
        duree_min: 30
  - titre: La farce
    duree_min: 70
    etapes:
      - texte: Cuire {oeuf} dans l’eau bouillante, jusqu’à ce que le jaune soit ferme.
        duree_min: 10
        note: puis écaler et hacher
      - texte: Faire fondre {oignon} dans {saindoux-farce} à feu doux, jusqu’à ce que l’oignon soit translucide.
        duree_min: 12
      - texte: Ajouter {cumin}, {paprika} et {piment-en-poudre}, jusqu’à ce que les épices embaument.
        duree_min: 1
      - texte: Ajouter {boeuf} et {sel-farce} à feu vif, jusqu’à ce que la viande change tout juste de couleur.
        duree_min: 4
      - texte: Étaler dans un plat et laisser refroidir au réfrigérateur, jusqu’à ce que le jus fige.
        duree_min: 40
      - texte: Mélanger avec {ciboule}, {olive-verte} et les œufs durs.
        duree_min: 2
  - titre: Le pliage et la cuisson
    duree_min: 45
    etapes:
      - texte: Étaler la pâte à 3 mm, découper douze disques de 14 cm et garnir chacun d’une grosse cuillère de farce.
        duree_min: 20
      - texte: Mouiller le bord, plier en demi-lune et torsader, jusqu’à ce que tout soit bien fermé.
        duree_min: 8
        note: ou presser à la fourchette
      - texte: Badigeonner avec {oeuf-dorure} et cuire au four à 220 °C, jusqu’à ce que la pâte soit bien dorée.
        duree_min: 18

conservation:
  - 3 jours au réfrigérateur.
  - 3 mois au congélateur, crues, sans l’œuf dur dans la farce.
  - Pour réchauffer, 10 min au four à 180 °C.

si_ca_rate:
  - probleme: Le jus coule dans le four.
    solution: "La farce était tiède : bien froide, son jus reste figé jusqu’à la cuisson."
  - probleme: La farce est sèche.
    solution: Mettez presque autant d’oignon que de viande, et coupez-la au couteau.

remplacer:
  - de: saindoux
    vers: beurre
    ratio: "100 g pour 120 g"
    effet: Sans porc, pâte un peu plus tendre. Contient du lait.
  - de: pâte maison
    vers: disques de pâte à empanadas ou pâte brisée
    effet: Gain de 45 min.
  - de: bœuf
    vers: maïs, béchamel et fromage
    effet: Les empanadas de humita, sans viande. Contiennent du lait.

variantes:
  - nom: Aux raisins secs
    texte: "Ajoutez 30 g de raisins secs à la farce : on adore ou on déteste."
  - nom: Frites
    texte: "4 min dans l’huile à 180 °C : croûte plus croustillante."

conseils:
  - Servez avec un chimichurri ou une sauce tomate fraîche.

sources:
  - titre: Empanadas de carne cortada a cuchillo, la receta de Dolli Irigoyen
    auteur: Paulina Pereyra, Vía País
    url: https://viapais.com.ar/gourmet/hacer-mejores-empanadas-carne-cortada-cuchillo-receta-dolli-irigoyen-queden-perfectas_0_mlgeuCgxWc.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: ¿Por qué las empanadas argentinas cambian según la provincia ?
    auteur: Ignacio Risso, Billiken
    url: https://billiken.lat/mi-pais/por-que-las-empanadas-argentinas-cambian-segun-la-provincia/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Empanadas argentinas de carne o empanadas criollas
    auteur: Carmen Tía Alia, Directo al Paladar
    url: https://www.directoalpaladar.com/recetas-de-aperitivos/empanadas-argentinas-carne-mejor-receta-deliciosa-que-te-va-a-llevar-al-estrellato
    niveau: B
    consulte_le: 2026-12-25
---

En Argentine, chaque province a sa farce et sa façon de fermer le bord, le « repulgue ». Dans beaucoup de familles, la forme du pli annonce la garniture.

Les sources s’accordent sur le cumin, le paprika, l’œuf dur et une farce bien froide. La cheffe Dolli Irigoyen coupe la viande au couteau et met autant d’oignon que de viande ; l’autre prend du bœuf haché. Cette fiche suit la cheffe.
