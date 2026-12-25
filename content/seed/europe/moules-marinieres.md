---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: moules-marinieres
langue: fr
titre: Moules marinières
region: europe
origine: [France, Belgique]
type: plat
statut: brouillon
accroche: Des moules ouvertes au vin blanc avec des échalotes et du persil, à manger avec les doigts.
portions: 4
preparation_min: 30
cuisson_min: 15
niveau: facile
prix: 2
materiel: [grand faitout à couvercle, passoire, écumoire]
mots_cles: [moules, marinière, vin blanc, fruits de mer, moules-frites, rapide]

ingredients:
  - groupe: Les moules
    liste:
      - { id: moule, nom: moules de bouchot, quantite: 2.5, unite: kg }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }
      - { id: echalote, nom: échalote, pluriel: échalotes, detail: hachées, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: vin-blanc, nom: vin blanc sec, quantite: 30, unite: cl }
      - { id: persil-plat, nom: persil plat, detail: ciselé, quantite: 30, unite: g }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 0.5, unite: c_cafe, regle: a_gouter }

temps:
  - titre: Le tri
    duree_min: 20
    etapes:
      - texte: Gratter {moule} et rincer deux ou trois fois à l’eau froide, jusqu’à ce que l’eau soit claire.
        duree_min: 20
        note: jeter les moules cassées, et celles qui restent ouvertes quand on les tape
  - titre: La cuisson
    duree_min: 15
    etapes:
      - texte: Faire fondre {beurre} avec {echalote} et {ail}, jusqu’à ce que l’échalote soit translucide.
        duree_min: 4
      - texte: Verser {vin-blanc} et {poivre-noir}, puis porter à ébullition.
        duree_min: 2
      - texte: Ajouter les moules, couvrir et cuire à feu vif, jusqu’à ce qu’elles soient toutes grandes ouvertes.
        duree_min: 7
        note: secouer deux fois ; jeter celles qui restent fermées
      - texte: Parsemer de {persil-plat} et servir avec le jus, sans saler.
        duree_min: 1

conservation:
  - 1 jour au réfrigérateur, sans les coquilles, dans leur jus.
  - Pour réchauffer, 3 min dans leur jus à petits bouillons, une seule fois.

si_ca_rate:
  - probleme: Il y a du sable au fond.
    solution: Servez à l’écumoire et passez le jus dans un linge fin.
  - probleme: Les moules sont petites et dures.
    solution: "Elles ont trop cuit : arrêtez dès qu’elles s’ouvrent."

remplacer:
  - de: vin blanc
    vers: cidre brut ou bière blonde
    ratio: "1:1"
    effet: Plus doux, façon normande ou belge. La bière contient du gluten.
  - de: vin blanc
    vers: eau et un filet de citron
    ratio: "1:1"
    effet: "Sans alcool : le jus des moules fait le reste."
  - de: beurre
    vers: huile d’olive
    ratio: "40 g pour 3 c. à soupe"
    effet: Sans lait.

variantes:
  - nom: À la crème
    texte: Ajoutez 15 cl de crème liquide avec le persil et laissez bouillir 1 min.
  - nom: Au curry
    texte: Ajoutez 2 c. à café de curry avec les échalotes.

conseils:
  - Achetez-les le jour même et gardez-les au frais, jamais dans l’eau.
  - Servez avec des frites et du pain pour saucer.

sources:
  - titre: Moules marinières
    auteur: Chef Philippe, Meilleur du Chef
    url: https://www.meilleurduchef.com/fr/recette/moules-marinieres.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Recette des moules marinière
    auteur: Routard.com
    url: https://www.routard.com/fr/mag/dossier/a/recette-des-moules-mariniere
    niveau: B
    consulte_le: 2026-12-25
---

Le plat se mange de la Bretagne à la Belgique. À Lille, pendant la Braderie de septembre, les restaurants empilent les coquilles devant leur porte pour montrer qui en a servi le plus.

Les sources s’accordent sur les échalotes, l’ail, le persil et 30 cl de vin blanc, sans sel. L’une met tout à froid dans le faitout, l’autre fait d’abord fondre les échalotes au beurre : cette fiche suit la seconde, plus douce.
