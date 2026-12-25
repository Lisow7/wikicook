---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: tzatziki
langue: fr
titre: Tzatziki
nom_origine:
  texte: Τζατζίκι
  transcription: tzatzíki
  langue: el
region: mediterranee
origine: [Grèce]
type: entree
statut: brouillon
accroche: Du yaourt grec épais, du concombre râpé, de l’ail et de l’aneth, à servir bien frais.
portions: 6
preparation_min: 15
cuisson_min: 0
niveau: facile
prix: 1
materiel: [râpe, torchon propre, saladier]
mots_cles: [tzatziki, Grèce, concombre, yaourt, mezzé, sauce froide]

ingredients:
  - groupe: Le tzatziki
    liste:
      - { id: concombre, nom: concombre, pluriel: concombres, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: yaourt, nom: yaourt grec, quantite: 500, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: vinaigre, nom: vinaigre de vin blanc, quantite: 1, unite: c_soupe }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 2, unite: c_soupe }
      - { id: aneth, nom: aneth, detail: ciselé, quantite: 10, unite: g }

temps:
  - titre: Le tzatziki
    duree_min: 50
    etapes:
      - texte: Râper {concombre} et mélanger avec {sel}, jusqu’à ce que l’eau sorte.
        duree_min: 10
      - texte: Presser fort le concombre dans le torchon, jusqu’à ce qu’il ne goutte plus.
        duree_min: 2
      - texte: Mélanger {yaourt}, {ail}, {vinaigre}, {huile-d-olive}, {aneth} et le concombre, jusqu’à ce que la sauce soit épaisse.
        duree_min: 3
      - texte: "Laisser reposer au réfrigérateur : l’ail se fond dans le yaourt."
        duree_min: 30

conservation:
  - 3 jours au réfrigérateur, dans une boîte fermée. L’ail prend de la force.

si_ca_rate:
  - probleme: Le tzatziki est liquide.
    solution: "Le concombre n’était pas assez pressé, ou le yaourt pas assez égoutté : laissez-le 1 h dans un linge."
  - probleme: L’ail domine.
    solution: Ajoutez du yaourt et un filet d’huile, et n’en mettez qu’une gousse la prochaine fois.

remplacer:
  - de: yaourt grec
    vers: yaourt nature égoutté une nuit
    ratio: "500 g pour 1 kg"
    effet: Même texture, à prévoir la veille.
  - de: yaourt grec
    vers: yaourt de soja nature épais
    ratio: "1:1"
    effet: Sans lait. Contient du soja.
  - de: aneth
    vers: menthe
    ratio: "1:1"
    effet: Plus frais, courant dans les îles.

variantes:
  - nom: Cacık turc
    texte: Allongez avec 20 cl d’eau froide et servez dans un bol, comme une soupe fraîche.

conseils:
  - Servez avec du pain pita, des légumes crus ou des grillades.

sources:
  - titre: Tzatziki Sauce
    auteur: Suzy Karadsheh, The Mediterranean Dish
    url: https://themediterraneandish.com/tzatziki-sauce-recipe
    niveau: B
    consulte_le: 2026-12-25
  - titre: "Cucumber yogurt dip : tzatziki"
    auteur: Michael Psilakis, The Splendid Table
    url: https://www.splendidtable.org/recipes/cucumber-yogurt-dip-tzatziki
    niveau: B
    consulte_le: 2026-12-25
---

En Grèce, le tzatziki se pose au milieu de la table avec les autres mezzés, ou s’étale dans les pitas de souvlaki.

Les sources s’accordent sur le yaourt grec, le concombre, l’ail et le vinaigre. L’une râpe et presse le concombre, l’autre l’épépine et le coupe en dés ; cette fiche râpe et presse, pour une sauce plus ferme.
