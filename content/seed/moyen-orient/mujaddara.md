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
      - texte: Trier et rincer {lentilles-brunes}, puis les cuire dans la moitié de {eau}, jusqu’à ce qu’elles soient tendres à l’extérieur mais encore fermes au cœur. Égoutter.
        duree_min: 12
  - titre: Les oignons
    duree_min: 40
    etapes:
      - texte: Chauffer {huile-d-olive} dans la sauteuse, puis y cuire {oignon} à feu moyen en remuant souvent, jusqu’à ce qu’ils soient d’un brun profond, presque croustillants.
        duree_min: 35
        note: ne pas les laisser noircir, ils deviendraient amers
      - texte: Retirer un tiers des oignons à l’écumoire et les égoutter sur du papier absorbant, jusqu’à ce qu’ils soient croustillants en refroidissant.
        duree_min: 2
  - titre: Le mijotage
    duree_min: 30
    etapes:
      - texte: Verser le reste de l’eau sur les oignons restés dans la sauteuse et porter à ébullition, jusqu’à ce que l’eau prenne une couleur brune.
        duree_min: 3
      - texte: Ajouter {riz}, les lentilles, {cumin}, {sel} et {poivre-noir}, puis couvrir à feu très doux, jusqu’à ce que l’eau soit absorbée et le riz tendre.
        duree_min: 18
      - texte: Laisser reposer à couvert hors du feu, jusqu’à ce que les grains se détachent.
        duree_min: 10
      - texte: Servir garni des oignons croustillants, avec un yaourt ou une salade de tomates et concombre.

conservation:
  - 4 jours au réfrigérateur ; elle se mange aussi froide ou tiède.
  - Gardez les oignons croustillants à part, dans une boîte ouverte, pour qu’ils restent croquants.
  - 3 mois au congélateur, sans les oignons.

si_ca_rate:
  - probleme: Les oignons sont pâles et mous.
    solution: Il faut du temps. Continuez la cuisson ; ils brunissent d’un coup en fin de cuisson, surveillez-les.
  - probleme: Le fond attache.
    solution: Le feu était trop fort. Ne grattez pas le fond, servez le dessus, et ajoutez un peu d’eau la prochaine fois.
  - probleme: Les lentilles sont en purée.
    solution: Elles ont trop précuit. Raccourcissez la première cuisson à 8 ou 10 min.

remplacer:
  - de: riz long
    vers: boulgour gros
    ratio: "1:1"
    effet: Version syrienne et libanaise du Nord, au goût de noisette. Cuisson un peu plus courte.
  - de: huile d’olive
    vers: huile neutre
    ratio: "1:1"
    effet: Oignons tout aussi dorés, goût plus neutre.

variantes:
  - nom: Roz we ads
    texte: En Égypte, le même duo riz-lentilles s’appelle roz we ads, et il est parent du koshari.

conseils:
  - Le riz et les lentilles cuits ne doivent pas rester plus de 2 h à température ambiante. Refroidissez vite les restes et réchauffez-les jusqu’à ce qu’ils fument.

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

La mujaddara, plat de lentilles et de riz aux oignons frits, est répandue dans tout le Levant, du Liban à la Syrie et à la Jordanie. Plat simple et économique, elle est aussi, en Égypte, un repas des coptes pendant leur grand jeûne de printemps.

Les sources s’accordent sur le trio lentilles, riz, oignons bien bruns. Elles divergent sur la cuisson des lentilles, précuites ou non, et sur les épices ; cette fiche retient une précuisson courte et un peu de cumin, et garde une partie des oignons croustillants pour servir.
