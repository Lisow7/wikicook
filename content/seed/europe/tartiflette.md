---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tartiflette
langue: fr
titre: Tartiflette
region: europe
origine: [France, Savoie]
type: plat
statut: brouillon
accroche: Des pommes de terre fondantes, des lardons et un reblochon entier qui coule et gratine.
portions: 6
preparation_min: 25
cuisson_min: 65
niveau: facile
prix: 2
materiel: [grande casserole, grande poêle, plat à gratin]
mots_cles: [tartiflette, reblochon, Savoie, pommes de terre, gratin, fromage, hiver]

ingredients:
  - groupe: Le gratin
    liste:
      - { id: pomme-de-terre, nom: pommes de terre à chair ferme, quantite: 1.2, unite: kg }
      - { id: lardons, nom: lardons fumés, quantite: 200, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: émincés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: vin-blanc, nom: vin blanc sec, quantite: 10, unite: cl }
      - { id: creme, nom: crème fraîche épaisse, quantite: 15, unite: cl }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: reblochon, nom: reblochon entier, quantite: 450, unite: g }

temps:
  - titre: Les pommes de terre
    duree_min: 45
    etapes:
      - texte: Cuire {pomme-de-terre} avec la peau, au départ dans l’eau froide salée, jusqu’à ce qu’un couteau entre sans effort.
        duree_min: 20
        note: puis peler et couper en rondelles de 1 cm
      - texte: Dorer {lardons} à sec dans la poêle, jusqu’à ce que le gras soit fondu.
        duree_min: 5
      - texte: Ajouter {oignon}, jusqu’à ce que l’oignon soit blond et tendre.
        duree_min: 10
      - texte: Verser {vin-blanc}, jusqu’à ce qu’il soit presque évaporé.
        duree_min: 5
  - titre: Le gratin
    duree_min: 35
    etapes:
      - texte: Frotter le plat avec {ail}, puis étager pommes de terre, lardons, {creme} et {poivre-noir}.
        duree_min: 5
      - texte: Couper {reblochon} en deux dans l’épaisseur et poser les moitiés, croûte en haut.
        duree_min: 2
      - texte: Cuire au four à 200 °C, jusqu’à ce que le fromage coule et que la croûte soit dorée.
        duree_min: 25

conservation:
  - 3 jours au réfrigérateur, couvert.
  - "Se congèle mal : les pommes de terre deviennent farineuses."
  - Pour réchauffer, 20 min au four à 160 °C, couvert, bien chaud à cœur.

si_ca_rate:
  - probleme: Le gratin baigne dans le gras.
    solution: Égouttez les lardons sur du papier avant de monter le plat, et ne rajoutez pas d’huile.
  - probleme: Les pommes de terre s’écrasent.
    solution: Prenez une variété à chair ferme (charlotte, ratte) et coupez-les tièdes.

remplacer:
  - de: lardons
    vers: champignons poêlés et paprika fumé
    ratio: "1:1"
    effet: Version sans viande.
  - de: reblochon
    vers: munster, ou fromage à tartiflette
    ratio: "1:1"
    effet: Le munster est plus fort. Contient du lait.
  - de: vin blanc
    vers: bouillon et un filet de citron
    ratio: "1:1"
    effet: Sans alcool.

variantes:
  - nom: Péla
    texte: "L’ancêtre : pommes de terre et oignons sautés à la poêle, reblochon fondu dessus, sans crème ni lardons."

conseils:
  - "Le reblochon est au lait cru : pour une femme enceinte ou un jeune enfant, il doit être fondu et bouillant à cœur."
  - Servez avec une salade verte bien vinaigrée.

sources:
  - titre: What Is Tartiflette ?
    auteur: Emily Monaco, Food52
    url: https://food52.com/blog/27708-what-is-tartiflette
    niveau: B
    consulte_le: 2026-12-25
  - titre: How to cook tartiflette
    auteur: Great British Chefs
    url: https://www.greatbritishchefs.com/how-to-cook/how-to-cook-tartiflette
    niveau: B
    consulte_le: 2026-12-25
  - titre: La tartiflette passe pour une recette ancestrale, son véritable âge surprend
    auteur: Le Tribunal du Net
    url: https://www.letribunaldunet.fr/food/pommes-de-terre-lardons-reblochon-la-tartiflette-passe-pour-une-recette-ancestrale-son-veritable-age-surprend-meme-les-habitues-des-stations.html
    niveau: C
    consulte_le: 2026-12-25
---

La tartiflette date des années 1980. On cite tantôt un restaurateur de La Clusaz, tantôt le syndicat du reblochon, qui dit ne pas l’avoir inventée. Son ancêtre, la péla, se cuisait à la poêle dans les Aravis.

Les sources s’accordent sur les pommes de terre, l’oignon, les lardons et le reblochon croûte en haut. L’une ajoute 25 cl de crème, l’autre un trait de vin blanc : cette fiche met les deux, avec moins de crème.
