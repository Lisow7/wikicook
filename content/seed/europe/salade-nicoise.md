---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: salade-nicoise
langue: fr
titre: Salade niçoise
nom_origine:
  texte: Salada nissarda
  langue: oc
region: europe
origine: [France, Nice]
type: entree
statut: brouillon
accroche: Des tomates, des légumes crus, des œufs durs, du thon et des anchois, avec de l’huile d’olive.
portions: 4
preparation_min: 25
cuisson_min: 10
niveau: facile
prix: 2
materiel: [casserole, grand plat, couteau]
mots_cles: [salade niçoise, Nice, thon, anchois, tomate, été, sans cuisson]

ingredients:
  - groupe: Les légumes
    liste:
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: coupée en deux, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: tomate, nom: tomate, pluriel: tomates, detail: en quartiers, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: poivron, nom: petit poivron vert, pluriel: petits poivrons verts, detail: en fines lamelles, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: radis, nom: radis rose, pluriel: radis roses, quantite: 8, unite: piece }
      - { id: ciboule, nom: cébette ou oignon nouveau, pluriel: cébettes ou oignons nouveaux, detail: en rondelles, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: celeri-branche, nom: branche de céleri, pluriel: branches de céleri, detail: en fines lamelles, quantite: 1, unite: piece, regle: entier_ou_moitie }
  - groupe: La garniture
    liste:
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 4, unite: piece }
      - { id: thon, nom: thon à l’huile d’olive, detail: égoutté, quantite: 200, unite: g }
      - { id: anchois, nom: filet d’anchois, pluriel: filets d’anchois, quantite: 8, unite: piece }
      - { id: olive-noire, nom: petites olives noires de Nice, quantite: 50, unite: g }
      - { id: basilic, nom: basilic, quantite: 10, unite: g }
  - groupe: L’assaisonnement
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 5, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }

temps:
  - titre: Les œufs
    duree_min: 15
    etapes:
      - texte: Cuire {oeuf} dans l’eau bouillante, jusqu’à ce que le jaune soit ferme.
        duree_min: 10
      - texte: Refroidir dans l’eau froide, puis écaler et couper en quartiers.
        duree_min: 5
  - titre: Le montage
    duree_min: 15
    etapes:
      - texte: Frotter le plat avec {ail}.
        duree_min: 1
      - texte: Disposer {tomate} et saler avec {sel}, jusqu’à ce que les tomates rendent un peu de jus.
        duree_min: 5
      - texte: Répartir {poivron}, {radis}, {ciboule} et {celeri-branche} par-dessus, sans mélanger.
        duree_min: 4
      - texte: Ajouter {thon} en gros morceaux, {anchois}, {olive-noire}, les œufs et {basilic}.
        duree_min: 4
      - texte: Arroser avec {huile-d-olive} et {poivre-noir} au moment de servir.
        duree_min: 1

conservation:
  - 1 jour au réfrigérateur, sans l’huile ni le sel.

si_ca_rate:
  - probleme: La salade baigne dans l’eau.
    solution: "Les tomates ont été salées trop tôt : égouttez le jus, il fait une bonne vinaigrette."

remplacer:
  - de: thon
    vers: anchois, le double
    effet: "Autrefois, le thon coûtait trop cher : on ne mettait souvent que l’un des deux."
  - de: œufs
    vers: fèves fraîches
    ratio: "4 œufs pour 200 g"
    effet: Sans œuf, comme au printemps à Nice.

variantes:
  - nom: Pan bagnat
    texte: La même salade dans un pain rond frotté d’ail et mouillé d’huile, pressé 1 h au frais.
  - nom: Au printemps
    texte: Ajoutez des fèves crues et des petits artichauts violets en lamelles.

conseils:
  - "Pas de pommes de terre, de haricots verts ni de riz dans la version de Nice : à part l’œuf, rien n’est cuit."

sources:
  - titre: La salade niçoise
    auteur: Office de tourisme Nice Côte d’Azur, label Cuisine nissarde
    url: https://www.explorenicecotedazur.com/explorer/art-de-vivre/gastronomie-et-terroir/recettes-de-cuisine-nicoise/la-salade-nicoise/
    niveau: A
    consulte_le: 2026-12-25
  - titre: La vraie recette de la salade niçoise
    auteur: J.-S. Grinneiser, Slate
    url: https://www.slate.fr/life/70471/salade-nicoise
    niveau: B
    consulte_le: 2026-12-25
---

C’est au départ un plat pauvre, fait de tomates, d’anchois et d’olives. Les légumes changent avec la saison, toujours crus.

Les sources s’accordent sur les légumes crus, l’ail frotté et l’huile d’olive. L’une ajoute un peu de vinaigre et de l’oignon rouge, l’autre tient à l’huile seule : cette fiche suit le label de Nice.
