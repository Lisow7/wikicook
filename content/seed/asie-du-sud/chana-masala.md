---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: chana-masala
langue: fr
titre: Chana masala
nom_origine:
  texte: चना मसाला
  transcription: canā masālā
  langue: hi
region: asie-du-sud
origine: [Inde, Pendjab]
type: plat
statut: brouillon
accroche: Des pois chiches mijotés dans une sauce tomate aux épices, acidulée et généreuse, le grand classique du Pendjab.
portions: 4
preparation_min: 15
cuisson_min: 35
niveau: facile
prix: 1
materiel: [sauteuse ou cocotte, mixeur, petite poêle]
mots_cles: [chana masala, chole, pois chiches, végan, Pendjab, curry]

ingredients:
  - groupe: Le masala
    liste:
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: finement haché, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 15, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 4, unite: piece, regle: entier_ou_moitie }
      - { id: piment-vert, nom: piment vert, pluriel: piments verts, detail: fendus, quantite: 2, unite: piece, regle: a_gouter }
      - { id: curcuma, nom: curcuma en poudre, quantite: 0.5, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 1, unite: c_soupe }
      - { id: piment-du-cachemire, nom: piment du Cachemire en poudre, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: garam-masala, nom: garam masala, quantite: 1, unite: c_cafe }
      - { id: cumin, nom: cumin en graines, quantite: 1, unite: c_cafe }
  - groupe: Les pois chiches
    liste:
      - { id: pois-chiche, nom: pois chiches cuits, detail: "égouttés et rincés, 2 boîtes", quantite: 480, unite: g }
      - { id: eau, nom: eau chaude, elision: true, quantite: 30, unite: cl }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: citron, nom: citron, pluriel: citrons, detail: pressé, quantite: 0.5, unite: piece, regle: a_gouter }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 2, unite: c_soupe }

temps:
  - titre: Le masala
    duree_min: 25
    etapes:
      - texte: Chauffer {huile-neutre} dans la sauteuse, puis y faire revenir {oignon} avec une pincée de sel, jusqu’à ce que les bords soient bien dorés.
        duree_min: 8
      - texte: Mixer {tomate} avec un peu d’eau, jusqu’à obtenir une purée lisse.
        duree_min: 1
      - texte: Ajouter à l’oignon {gingembre}, {ail} et {piment-vert}, jusqu’à ce que l’odeur crue disparaisse.
        duree_min: 1
      - texte: Ajouter {curcuma}, {coriandre-en-poudre}, {piment-du-cachemire} et {garam-masala}, remuer quelques secondes, puis verser la purée de tomates, jusqu’à ce que l’huile se sépare de la sauce sur les bords.
        duree_min: 15
  - titre: Les pois chiches
    duree_min: 12
    etapes:
      - texte: Griller {cumin} à sec dans la petite poêle, jusqu’à ce qu’il embaume, puis l’écraser et l’ajouter au masala.
        duree_min: 2
      - texte: Ajouter {pois-chiche}, {eau} et {sel}, puis laisser mijoter, jusqu’à ce que la sauce enrobe les pois chiches. Écraser quelques pois chiches à la cuillère pour épaissir.
        duree_min: 8
      - texte: Couper le feu, puis ajouter {citron} et {coriandre}, jusqu’à ce que la sauce soit vive et acidulée. Servir avec du riz, des chapatis ou des bhaturas.

conservation:
  - 4 jours au réfrigérateur ; il est meilleur le lendemain.
  - 3 mois au congélateur.

si_ca_rate:
  - probleme: La sauce a un goût cru d’épices.
    solution: Le masala n’a pas assez cuit. Prolongez à feu doux jusqu’à ce que l’huile se sépare.
  - probleme: C’est trop épais.
    solution: Ajoutez de l’eau chaude petit à petit.
  - probleme: C’est fade.
    solution: "Salez, puis ajoutez du citron : l’acidité est la signature du plat."

remplacer:
  - de: citron
    vers: amchur (poudre de mangue verte)
    ratio: "½ citron pour 1 c. à café"
    effet: L’acidité traditionnelle du Pendjab, ajoutée pendant la cuisson.
  - de: pois chiches en boîte
    vers: pois chiches secs
    ratio: "200 g secs pour 480 g cuits"
    effet: Plus de goût. Trempez-les une nuit, puis cuisez-les environ 1 h ou 15 min en autocuiseur.

variantes:
  - nom: Amritsari
    texte: À Amritsar, on le termine avec une noix de beurre, des allumettes de gingembre et de l’oignon cru.
  - nom: Chole bhature
    texte: Servi avec des bhaturas, pains frits et gonflés, il devient le chole bhature.

conseils:
  - Pour un plat sans piment fort, retirez les graines des piments verts ou n’en mettez qu’un.

sources:
  - titre: Amritsari chana masala
    auteur: Anjum Anand, SBS Food
    url: https://www.sbs.com.au/food/recipes/amritsari-chana-masala
    niveau: B
    consulte_le: 2026-12-17
  - titre: Chana masala (authentic North Indian style)
    auteur: Dassana Amit, Dassana’s Veg Recipes
    url: https://www.vegrecipesofindia.com/chana-masala/
    niveau: C
    consulte_le: 2026-12-17
---

Le chana masala, ou chole, est un plat de pois chiches du nord de l’Inde, emblématique du Pendjab.

Les sources s’accordent sur la base : oignon doré, gingembre, ail, tomate, curcuma, garam masala, piment et une touche acide. Elles divergent sur cette acidité, poudre de grenade, tamarin, amchur ou citron ; cette fiche retient le citron, facile à trouver.
