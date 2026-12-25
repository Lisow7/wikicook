---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: baba-ganoush
langue: fr
titre: Baba ganoush
nom_origine:
  texte: بابا غنوج
  transcription: bābā ghannūj
  langue: ar
region: moyen-orient
origine: [Liban, Syrie]
type: entree
statut: brouillon
accroche: De l’aubergine grillée à la peau noire, écrasée avec du tahini, du citron et de l’ail.
portions: 4
preparation_min: 15
cuisson_min: 35
niveau: facile
prix: 1
materiel: [plaque de four, passoire, fourchette]
mots_cles: [baba ganoush, baba ghannouj, moutabal, caviar d’aubergine, aubergine, Liban, mezzé]

ingredients:
  - groupe: Le baba ganoush
    liste:
      - { id: aubergine, nom: aubergine, pluriel: aubergines, detail: grosses et fermes, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: tahini, nom: tahini, quantite: 3, unite: c_soupe }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpée, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 0.75, unite: c_cafe, regle: a_gouter }
  - groupe: Le service
    liste:
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 2, unite: c_soupe }
      - { id: persil-plat, nom: persil plat, detail: ciselé, quantite: 5, unite: g }

temps:
  - titre: Les aubergines
    duree_min: 50
    etapes:
      - texte: Piquer {aubergine} à la fourchette, pour que la peau n’éclate pas.
        duree_min: 2
      - texte: Griller sous le gril du four en tournant trois fois, jusqu’à ce que la peau soit noire et la chair affaissée.
        duree_min: 30
      - texte: Laisser tiédir à couvert, puis ouvrir et égoutter la chair dans la passoire, jusqu’à ce qu’elle ne goutte plus.
        duree_min: 15
        note: jeter la peau
  - titre: Le mélange
    duree_min: 5
    etapes:
      - texte: Écraser la chair à la fourchette avec {tahini}, le jus de {citron}, {ail} et {sel}, jusqu’à ce que la purée soit crémeuse, avec quelques morceaux.
        duree_min: 3
      - texte: Étaler dans une assiette et finir avec {huile-d-olive} et {persil-plat}.
        duree_min: 1

conservation:
  - 3 jours au réfrigérateur, dans une boîte fermée.
  - 2 mois au congélateur, un peu moins crémeux ensuite.

si_ca_rate:
  - probleme: Il manque le goût de fumé.
    solution: La peau doit vraiment noircir. Une pincée de paprika fumé aide.
  - probleme: Il est liquide ou amer.
    solution: Égouttez la chair plus longtemps et retirez les amas de graines.

remplacer:
  - de: tahini
    vers: yaourt grec
    ratio: "1:1"
    effet: Sans sésame, plus frais. Contient du lait.
  - de: aubergine
    vers: courgettes grillées
    ratio: "1:1"
    effet: Plus doux, à bien égoutter.

variantes:
  - nom: Sans tahini
    texte: "Avec de la tomate, de l’oignon, du persil et de la mélasse de grenade : au Liban et en Syrie, certains gardent le nom de baba ganoush pour cette salade."

conseils:
  - Sur une flamme de gaz ou au barbecue, 15 min suffisent et le goût est plus fumé.
  - Servez avec du pain pita chaud et des grains de grenade.

sources:
  - titre: Baba Ghannüge
    auteur: Anissa Helou
    url: https://anissahelou.substack.com/p/baba-ghannuge
    niveau: A
    consulte_le: 2026-12-25
  - titre: Baba Gannouj
    auteur: Maureen Abood
    url: https://maureenabood.com/baba-gannouj-recipe/
    niveau: B
    consulte_le: 2026-12-25
---

Au Liban, on dit baba ghannouj ; en Syrie, plutôt moutabal, « ou l’inverse », selon l’endroit. « Baba » veut dire papa, et « ghannouj » gâté, choyé.

Les sources s’accordent sur l’aubergine grillée entière, écrasée à la main et jamais mixée, puis sur le tahini, le citron et l’ail.
