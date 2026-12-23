---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: houmous
langue: fr
titre: Houmous
nom_origine:
  texte: حمص بطحينة
  transcription: ḥummuṣ bi-ṭaḥīna
  langue: ar
region: moyen-orient
origine: [Liban, Proche-Orient]
type: entree
statut: brouillon
accroche: Une purée de pois chiches et de tahini, relevée de citron et d’ail, à saucer avec du pain.
portions: 4
preparation_min: 15
cuisson_min: 0
niveau: facile
prix: 1
materiel: [mixeur ou robot, presse-citron]
mots_cles: [houmous, hummus, pois chiches, tahini, mezzé, végan]

ingredients:
  - groupe: Le houmous
    liste:
      - { id: pois-chiche, nom: pois chiches cuits, detail: "égouttés, 2 boîtes environ", quantite: 400, unite: g }
      - { id: tahini, nom: tahini, detail: crème de sésame, quantite: 4, unite: c_soupe }
      - { id: citron, nom: citron, pluriel: citrons, detail: pressé, quantite: 1, unite: piece, regle: a_gouter }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: écrasée, quantite: 1, unite: piece, regle: a_gouter }
      - { id: cumin, nom: cumin en poudre, quantite: 0.5, unite: c_cafe, facultatif: true }
      - { id: sel, nom: sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau froide ou eau de cuisson des pois chiches, elision: true, quantite: 4, unite: c_soupe }
  - groupe: Pour servir
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 2, unite: c_soupe }

temps:
  - titre: Le houmous
    duree_min: 15
    etapes:
      - texte: Mixer {pois-chiche} très finement, jusqu’à obtenir une pâte épaisse.
        duree_min: 3
      - texte: Ajouter {tahini}, {citron}, {ail}, {cumin} et {sel}, puis mixer, jusqu’à ce que tout soit lisse.
        duree_min: 3
      - texte: Verser {eau} petit à petit en mixant, jusqu’à ce que le houmous soit crémeux et brillant.
        duree_min: 3
      - texte: Goûter, puis ajuster le sel et le citron.
        duree_min: 1
      - texte: Étaler dans une assiette en creusant le centre, puis arroser de {huile-d-olive}.
        duree_min: 1

conservation:
  - 4 jours au réfrigérateur, dans une boîte fermée, sous un filet d’huile.
  - 3 mois au congélateur, en petites portions. Remuez après décongélation.

si_ca_rate:
  - probleme: Le houmous est granuleux.
    solution: Mixez plus longtemps, avec un peu d’eau froide. La prochaine fois, pelez les pois chiches dans un torchon.
  - probleme: Il est amer.
    solution: "Ajoutez du citron et une pincée de sel : ils adoucissent l’amertume du tahini."
  - probleme: Il est trop épais.
    solution: Ajoutez de l’eau froide, une cuillère à la fois, en mixant.

remplacer:
  - de: pois chiches en boîte
    vers: pois chiches secs
    ratio: "160 g secs pour 400 g cuits"
    effet: Meilleur goût. Une nuit de trempage, puis environ 1 h de cuisson dans de l’eau non salée.
  - de: tahini
    vers: rien
    effet: Ce n’est plus vraiment du houmous. Ajoutez de l’huile d’olive.

variantes:
  - nom: Garni
    texte: Paprika, persil haché, pois chiches entiers ou pignons grillés au centre.

conseils:
  - Le sésame est un allergène majeur. Le tahini en est fait à 100 %.

sources:
  - titre: Recette du hommos (houmous)
    auteur: La rédaction du Routard
    url: https://www.routard.com/contenu-dossier/cid139285-recette-du-hommos.html
    niveau: B
    consulte_le: 2026-12-17
  - titre: "#InstaCook : la recette du houmous"
    auteur: Stéphanie Linsingh, RTBF
    url: https://www.rtbf.be/article/instacook-la-recette-du-houmous-9047918
    niveau: B
    consulte_le: 2026-12-17
---

Le houmous (« pois chiche » en arabe et en hébreu) se partage dans tout le Proche-Orient, et plusieurs pays le revendiquent. Son nom complet, hummus bi tahina, dit l’essentiel : des pois chiches à la crème de sésame.

Les sources s’accordent sur les pois chiches, le tahini, le citron, l’ail et le sel. Elles divergent sur le cumin ; ici, il est facultatif.
