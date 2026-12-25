---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: falafel
langue: fr
titre: Falafels
nom_origine:
  texte: فلافل
  transcription: falāfil
  langue: ar
region: moyen-orient
origine: [Égypte, Levant]
type: plat
statut: brouillon
accroche: Des boulettes de pois chiches aux herbes, croustillantes dehors, vertes et moelleuses dedans.
portions: 4
preparation_min: 25
cuisson_min: 20
niveau: moyen
prix: 1
materiel: [mixeur, casserole haute, écumoire, thermomètre de cuisine]
mots_cles: [falafel, pois chiches, végétarien, végan, street food]

ingredients:
  - groupe: Les falafels
    liste:
      - { id: pois-chiche, nom: pois chiches secs, quantite: 250, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: "petit, en quartiers", quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: persil-plat, nom: persil plat, quantite: 30, unite: g }
      - { id: coriandre, nom: coriandre fraîche, quantite: 30, unite: g }
      - { id: cumin, nom: cumin en poudre, quantite: 2, unite: c_cafe }
      - { id: coriandre-en-poudre, nom: coriandre en poudre, quantite: 1, unite: c_cafe }
      - { id: farine-de-ble, nom: farine de blé ou de pois chiches, quantite: 2, unite: c_soupe }
      - { id: bicarbonate, nom: bicarbonate de soude alimentaire, quantite: 0.5, unite: c_cafe, regle: exact }
      - { id: sel, nom: sel, quantite: 1.5, unite: c_cafe, regle: a_gouter }
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: pour la friture, quantite: 75, unite: cl }
  - groupe: La sauce
    liste:
      - { id: tahini, nom: tahini, quantite: 80, unite: g }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: eau, nom: eau, quantite: 6, unite: cl }

temps:
  - titre: Le trempage
    duree_min: 720
    etapes:
      - texte: Plonger {pois-chiche} dans trois fois leur volume d’eau froide, jusqu’à ce que les pois chiches doublent de taille.
        duree_min: 720
        note: une nuit, sans les cuire ensuite
  - titre: La pâte
    duree_min: 45
    etapes:
      - texte: Égoutter et sécher les pois chiches dans un torchon, jusqu’à ce qu’ils ne mouillent plus la main.
        duree_min: 3
      - texte: Mixer les pois chiches avec {oignon}, {ail}, {persil-plat} et {coriandre}, jusqu’à obtenir une semoule verte et fine.
        duree_min: 4
        note: pas une purée
      - texte: Mélanger avec {cumin}, {coriandre-en-poudre}, {farine-de-ble}, {bicarbonate} et {sel}, jusqu’à ce que la pâte tienne quand on la presse.
        duree_min: 2
      - texte: Laisser reposer au réfrigérateur, jusqu’à ce que la pâte soit ferme.
        duree_min: 30
  - titre: La friture
    duree_min: 20
    etapes:
      - texte: Chauffer {huile-neutre} à 180 °C dans la casserole, remplie au tiers au plus.
        duree_min: 8
      - texte: Former une vingtaine de boulettes et en frire cinq à la fois, jusqu’à ce que la croûte soit brun doré.
        duree_min: 4
        note: puis égoutter sur du papier absorbant
      - texte: Fouetter {tahini} avec le jus de {citron} et {eau}, jusqu’à ce que la sauce soit lisse et coulante.
        duree_min: 2

conservation:
  - 2 jours au réfrigérateur pour la pâte crue.
  - 3 mois au congélateur pour les boulettes crues. Faites-les frire sans les décongeler.
  - Pour réchauffer des falafels cuits, 8 min au four à 180 °C.

si_ca_rate:
  - probleme: Les boulettes se défont dans l’huile.
    solution: "La pâte est trop humide : ajoutez une cuillère de farine et pressez plus fort."
  - probleme: L’intérieur est cru.
    solution: L’huile est trop chaude, ou les boulettes trop grosses. Visez 3 cm et 180 °C.

remplacer:
  - de: farine de blé
    vers: farine de pois chiches
    ratio: "1:1"
    effet: Sans blé, goût plus marqué. Vérifiez l’étiquette.
  - de: pois chiches secs
    vers: fèves sèches décortiquées
    ratio: "1:1"
    effet: La version égyptienne, plus fondante.

variantes:
  - nom: Au four
    texte: 25 min à 200 °C, badigeonnés d’huile. Moins croustillants, mais plus légers.
  - nom: En sandwich
    texte: Dans un pain pita, avec tomate, concombre, chou, pickles et sauce au tahini.

conseils:
  - "N’utilisez jamais de pois chiches en boîte : déjà cuits, ils se défont dans l’huile."
  - "Ne laissez jamais l’huile chaude sans surveillance. Si elle prend feu, coupez le feu et couvrez : jamais d’eau."

sources:
  - titre: Falafel Recipe
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/falafel/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Falafel Recipe (Crispy Middle Eastern Style)
    auteur: Dassana Amit, Veg Recipes of India
    url: https://vegrecipesofindia.com/falafel-recipe-chickpea-falafel-recipe
    niveau: B
    consulte_le: 2026-12-25
---

On attribue souvent le falafel à l’Égypte, où il se fait aux fèves. Aux pois chiches, il est devenu le sandwich de tout le Levant.

Les sources s’accordent sur un point : des pois chiches trempés, jamais cuits. Elles divergent sur les herbes ; cette fiche en met beaucoup, pour un cœur bien vert.
