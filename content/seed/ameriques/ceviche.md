---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: ceviche
langue: fr
titre: Ceviche péruvien
nom_origine:
  texte: cebiche
  langue: es
region: ameriques
origine: [Pérou]
type: entree
statut: brouillon
accroche: Du poisson blanc saisi par le citron vert, avec oignon rouge, piment et patate douce.
portions: 4
preparation_min: 25
cuisson_min: 20
niveau: facile
prix: 3
materiel: [saladier bien froid, couteau bien aiguisé, casserole]
mots_cles: [ceviche, cebiche, poisson cru, Pérou, citron vert]

ingredients:
  - groupe: Le ceviche
    liste:
      - { id: poisson-blanc, nom: filets de poisson blanc très frais, detail: "bar, daurade ou lieu, sans peau", quantite: 600, unite: g }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: citron-vert, nom: citron vert, pluriel: citrons verts, quantite: 10, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: piment-rouge, nom: piment rouge frais, pluriel: piments rouges frais, detail: "épépiné, émincé", quantite: 1, unite: piece, regle: a_gouter }
      - { id: oignon, nom: oignon rouge, pluriel: oignons rouges, detail: émincé très fin, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: coriandre, nom: coriandre fraîche, detail: ciselée, quantite: 3, unite: c_soupe }
  - groupe: L’accompagnement
    liste:
      - { id: patate-douce, nom: patate douce, pluriel: patates douces, quantite: 2, unite: piece }
      - { id: mais, nom: épi de maïs, pluriel: épis de maïs, quantite: 1, unite: piece }

temps:
  - titre: L’accompagnement
    duree_min: 25
    etapes:
      - texte: Cuire {patate-douce} et {mais} dans l’eau bouillante, jusqu’à ce que la lame d’un couteau s’enfonce sans résister.
        duree_min: 20
        note: puis refroidir et couper en tranches
  - titre: Le ceviche
    duree_min: 25
    etapes:
      - texte: Tremper {oignon} dans l’eau glacée, jusqu’à ce que les lamelles soient croquantes.
        duree_min: 5
        note: puis égoutter
      - texte: Couper {poisson-blanc} en cubes de 2 cm.
        duree_min: 5
        note: poisson congelé 7 jours à la maison, puis décongelé au réfrigérateur
      - texte: Mélanger le poisson avec {sel} dans le saladier froid.
        duree_min: 2
      - texte: Ajouter le jus de {citron-vert}, {ail} et {piment-rouge}, puis laisser au réfrigérateur, jusqu’à ce que le poisson blanchisse en surface.
        duree_min: 10
      - texte: Mélanger avec l’oignon et {coriandre}, puis servir aussitôt avec la patate douce et le maïs.
        duree_min: 1

conservation:
  - "Ne se garde pas : à manger dans l’heure."

si_ca_rate:
  - probleme: Le poisson est caoutchouteux.
    solution: "Il a mariné trop longtemps : 10 min suffisent."
  - probleme: C’est amer.
    solution: Les citrons ont été trop pressés. Arrêtez avant que l’écorce rende son amertume.

remplacer:
  - de: poisson blanc
    vers: cœurs de palmier et avocat
    ratio: "1:1"
    effet: Version végane, sans poisson cru.

variantes:
  - nom: Mixte
    texte: Avec des crevettes et du calamar cuits, ajoutés à la fin. Contient crustacés et mollusques.
  - nom: Leche de tigre
    texte: La marinade se sert dans un petit verre, bien froide, à côté.

conseils:
  - "Congelez le poisson 7 jours dans un congélateur domestique avant de le préparer : cela tue les parasites (anisakis). Le citron ne les tue pas."
  - "Le poisson reste cru : ce plat est déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles."

sources:
  - titre: ¿Cuál es la receta del ceviche peruano original ?
    auteur: Diego Gallegos, La República
    url: https://larepublica.pe/recetas/cual-es-la-receta-del-ceviche-peruano-original-sigue-el-paso-a-paso-del-tradicional-plato-nacional-atmpe-199120
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Día del cebiche : la receta clásica peruana, paso a paso"
    auteur: Iraide Almudí, ¡Hola !
    url: https://www.hola.com/cocina/noticias/20230628615094/cebiche-peruano-receta-clasica/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Poissons et produits de la pêche, conseils de consommation
    auteur: Anses
    url: https://www.anses.fr/fr/system/files/ANSES-Ft-RecosPoissons.pdf?download=1
    niveau: A
    consulte_le: 2026-12-25
---

Les Mochicas de la côte péruvienne faisaient déjà mariner le poisson dans un fruit acide, le tumbo. Les agrumes sont arrivés avec les Espagnols. Le ceviche fait partie du patrimoine culturel du Pérou depuis 2004 et a sa fête, le 28 juin.

Les sources s’accordent sur le poisson, le citron vert, le piment, l’oignon rouge, la patate douce et le maïs, avec une marinade très courte. Cette fiche ajoute la congélation, que les recettes oublient.
