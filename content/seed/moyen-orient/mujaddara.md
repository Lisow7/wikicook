---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: mujaddara
langue: fr
titre: Mujaddara
nom_origine:
  texte: مجدرة
  transcription: mujaddara
  langue: ar
region: moyen-orient
origine: [Liban, Levant]
type: plat
statut: brouillon
accroche: Lentilles et riz cuits ensemble, couronnés d’oignons frits jusqu’au brun profond. Trois ingrédients, beaucoup de goût.
portions: 4
preparation_min: 15
cuisson_min: 75
niveau: facile
prix: 1
materiel: [grande sauteuse, casserole à fond épais avec couvercle, passoire, papier absorbant]
mots_cles: [mujaddara, mujadara, lentilles, riz, oignons, végan, Liban]

ingredients:
  - groupe: Les lentilles et le riz
    liste:
      - { id: lentilles-brunes, nom: lentilles brunes ou vertes, quantite: 200, unite: g }
      - { id: riz, nom: riz long, detail: trempé 15 min puis égoutté, quantite: 180, unite: g }
      - { id: eau, nom: eau, elision: true, quantite: 1, unite: l }
      - { id: cumin, nom: cumin en poudre, quantite: 1, unite: c_cafe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Les oignons
    liste:
      - { id: oignon, nom: gros oignon, pluriel: gros oignons, detail: émincés, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 10, unite: cl }

temps:
  - titre: Les lentilles
    duree_min: 15
    etapes:
      - texte: Trier et rincer {lentilles-brunes}, puis les cuire dans la moitié de {eau}, jusqu’à ce qu’elles soient tendres dehors, encore fermes au cœur.
        duree_min: 12
        note: puis égoutter
  - titre: Les oignons
    duree_min: 40
    etapes:
      - texte: Cuire {oignon} avec {huile-d-olive} à feu moyen, en remuant souvent, jusqu’à ce que les oignons soient brun foncé, presque croustillants.
        duree_min: 35
        note: ne pas les noircir, ils deviendraient amers
      - texte: Égoutter un tiers des oignons sur du papier absorbant, jusqu’à ce qu’ils croustillent en refroidissant.
        duree_min: 2
  - titre: Le mijotage
    duree_min: 30
    etapes:
      - texte: Verser le reste de l’eau sur les autres oignons et porter à ébullition, jusqu’à ce que l’eau brunisse.
        duree_min: 3
      - texte: Ajouter {riz}, les lentilles, {cumin}, {sel} et {poivre-noir}, puis couvrir à feu très doux, jusqu’à ce que l’eau soit absorbée et le riz tendre.
        duree_min: 18
      - texte: Laisser reposer à couvert hors du feu, jusqu’à ce que les grains se détachent.
        duree_min: 10
      - texte: Servir avec les oignons croustillants.
        note: avec un yaourt ou une salade de tomates et concombre

conservation:
  - 4 jours au réfrigérateur, se mange aussi froide ou tiède.
  - Les oignons croustillants à part, dans une boîte ouverte.
  - 3 mois au congélateur, sans les oignons.

si_ca_rate:
  - probleme: Les oignons sont pâles et mous.
    solution: Continuez la cuisson. Ils brunissent d’un coup à la fin, surveillez-les.
  - probleme: Le fond attache.
    solution: Ne grattez pas, servez le dessus. La prochaine fois, baissez le feu et ajoutez un peu d’eau.
  - probleme: Les lentilles sont en purée.
    solution: La prochaine fois, précuisez-les 8 à 10 min seulement.

remplacer:
  - de: riz long
    vers: boulgour gros
    ratio: "1:1"
    effet: Version syrienne et libanaise du Nord, au goût de noisette, un peu plus courte à cuire. Contient du gluten.
  - de: huile d’olive
    vers: huile neutre
    ratio: "1:1"
    effet: Goût plus neutre, oignons tout aussi dorés.

variantes:
  - nom: Roz we ads
    texte: Le même duo riz-lentilles en Égypte, parent du koshari.

conseils:
  - Ne laissez pas le riz et les lentilles cuits plus de 2 h à température ambiante. Refroidissez vite les restes et réchauffez-les jusqu’à ce qu’ils fument.

sources:
  - titre: Rice and lentils (mujadra)
    auteur: Josephine Moussa, SBS Food
    url: https://www.sbs.com.au/food/recipes/rice-and-lentils-mujadra
    niveau: B
    consulte_le: 2026-12-17
  - titre: "Mujadara : lentils and rice with crispy onions"
    auteur: Suzy Karadsheh, The Mediterranean Dish
    url: https://www.themediterraneandish.com/mujadara-lentils-and-rice/
    niveau: C
    consulte_le: 2026-12-17
---

Ce plat simple et économique est répandu dans tout le Levant, du Liban à la Syrie et à la Jordanie. En Égypte, c’est aussi un repas des coptes pendant leur grand jeûne de printemps.

Les sources s’accordent sur le trio lentilles, riz et oignons bien bruns. Elles divergent sur la précuisson des lentilles et sur les épices ; cette fiche retient une précuisson courte et un peu de cumin.
