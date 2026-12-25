---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tarte-tatin
langue: fr
titre: Tarte Tatin
region: europe
origine: [France, Lamotte-Beuvron]
type: dessert
statut: brouillon
accroche: Des pommes confites dans le caramel, cuites sous la pâte, puis retournées.
portions: 8
preparation_min: 30
cuisson_min: 75
niveau: moyen
prix: 1
materiel: [moule à Tatin ou poêle de 24 cm allant au four, saladier, rouleau à pâtisserie]
mots_cles: [tarte Tatin, pommes, caramel, tarte, dessert]

ingredients:
  - groupe: La pâte
    liste:
      - { id: farine-de-ble, nom: farine de blé, quantite: 200, unite: g }
      - { id: beurre-pate, lexique: beurre, nom: beurre froid, detail: en dés, quantite: 100, unite: g }
      - { id: sel, nom: sel, quantite: 2, unite: pincee, regle: a_gouter }
      - { id: eau, nom: eau, detail: bien froide, quantite: 5, unite: cl }
  - groupe: Les pommes
    liste:
      - { id: pomme, nom: pommes, detail: "épluchées, en quartiers", quantite: 1.5, unite: kg }
      - { id: sucre, nom: sucre, quantite: 120, unite: g }
      - { id: beurre, nom: beurre, quantite: 80, unite: g }

temps:
  - titre: La pâte
    duree_min: 35
    etapes:
      - texte: Frotter {farine-de-ble}, {beurre-pate} et {sel} du bout des doigts, jusqu’à obtenir un sable grossier.
        duree_min: 5
      - texte: Ajouter {eau} et rassembler, jusqu’à ce que la pâte forme une boule.
        duree_min: 1
        note: sans la pétrir
      - texte: Laisser reposer au frais, jusqu’à ce que la pâte soit ferme.
        duree_min: 30
  - titre: Les pommes
    duree_min: 40
    etapes:
      - texte: Faire fondre {beurre} avec {sucre} dans le moule, à feu moyen, jusqu’à ce que le mélange bouillonne.
        duree_min: 5
      - texte: Serrer {pomme} debout dans le moule, sans laisser de trou.
        duree_min: 5
      - texte: Cuire à feu moyen sans remuer, jusqu’à ce que le caramel soit brun et que les pommes soient tendres.
        duree_min: 30
        note: tourner le moule de temps en temps
  - titre: La cuisson sous la pâte
    duree_min: 50
    etapes:
      - texte: Étaler la pâte, couvrir les pommes et rentrer les bords, puis piquer le dessus.
        duree_min: 5
      - texte: Cuire au four à 200 °C, jusqu’à ce que la pâte soit bien dorée.
        duree_min: 30
      - texte: Laisser tiédir, puis retourner la tarte sur un plat.
        duree_min: 15
        note: attention, le caramel coule et brûle

conservation:
  - 2 jours à température ambiante, sous une cloche.
  - Pour réchauffer, 10 min au four à 160 °C.

si_ca_rate:
  - probleme: Les pommes restent collées au moule.
    solution: "Le caramel a refroidi : posez le moule 1 min sur le feu, puis retournez."
  - probleme: Il y a trop de jus.
    solution: "Les pommes étaient trop juteuses : prolongez la cuisson sur le feu avant de poser la pâte."

remplacer:
  - de: pâte brisée maison
    vers: pâte feuilletée au beurre
    ratio: "1:1"
    effet: Plus légère et croustillante, mais elle ramollit plus vite.
  - de: pommes
    vers: poires fermes
    ratio: "1:1"
    effet: "Plus juteuses : 10 min de plus sur le feu."

variantes:
  - nom: À la fleur de sel
    texte: Une pincée sur les pommes au moment de servir.

conseils:
  - Servez tiède, avec une cuillère de crème fraîche épaisse.

sources:
  - titre: La vraie recette de la tarte Tatin
    auteur: Slate
    url: https://www.slate.fr/story/93575/vraie-recette-tarte-tatin
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Tarte Tatin : un délice de pommes fondantes caramélisées"
    auteur: Explore France
    url: https://www.france.fr/fr/article/tarte-tatin-recette/
    niveau: A
    consulte_le: 2026-12-25
---

Elle porte le nom de Stéphanie et Caroline Tatin, qui tenaient un hôtel à Lamotte-Beuvron, en Sologne, à la fin du XIXe siècle. L’histoire de la tarte oubliée puis retournée est une légende : les sœurs n’ont pas laissé de recette écrite. Le critique Curnonsky l’a fait connaître à Paris en 1926.

Les sources s’opposent sur la pâte, brisée ou feuilletée, et sur le caramel, fait avant ou avec les pommes. Cette fiche suit la méthode de Sologne : pâte brisée, et pommes, beurre et sucre cuits ensemble.
