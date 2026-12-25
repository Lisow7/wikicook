---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: hachis-parmentier
langue: fr
titre: Hachis parmentier
region: europe
origine: [France]
type: plat
statut: brouillon
accroche: Du bœuf mijoté à la tomate sous une purée maison, gratinée au four.
portions: 6
preparation_min: 30
cuisson_min: 75
niveau: facile
prix: 1
materiel: [grande casserole, sauteuse, presse-purée, plat à gratin]
mots_cles: [hachis, parmentier, purée, bœuf haché, gratin, restes]

ingredients:
  - groupe: La purée
    liste:
      - { id: pomme-de-terre, nom: pommes de terre à purée, detail: en gros morceaux, quantite: 1.5, unite: kg }
      - { id: lait, nom: lait entier, quantite: 30, unite: cl }
      - { id: beurre, nom: beurre, quantite: 80, unite: g }
      - { id: muscade, nom: noix de muscade râpée, quantite: 2, unite: pincee }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La viande
    liste:
      - { id: oignon, nom: oignon, pluriel: oignons, detail: hachés, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 1, unite: c_soupe }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 600, unite: g }
      - { id: concentre-de-tomate, nom: concentré de tomate, quantite: 2, unite: c_soupe }
      - { id: bouillon, nom: bouillon de bœuf, quantite: 15, unite: cl }
      - { id: persil-plat, nom: persil plat, detail: haché, quantite: 4, unite: c_soupe }
      - { id: sel-viande, lexique: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: poivre-noir, nom: poivre noir moulu, quantite: 2, unite: pincee, regle: a_gouter }
  - groupe: Le dessus
    liste:
      - { id: gruyere, nom: gruyère râpé, quantite: 80, unite: g }

temps:
  - titre: La purée
    duree_min: 35
    etapes:
      - texte: Cuire {pomme-de-terre} dans de l’eau salée, départ à froid, jusqu’à ce que la pointe d’un couteau entre sans effort.
        duree_min: 25
      - texte: Égoutter et écraser avec {beurre}, puis {lait}, {muscade} et {sel}, jusqu’à ce que la purée soit lisse et souple.
        duree_min: 5
        note: avec du lait chaud
  - titre: La viande
    duree_min: 25
    etapes:
      - texte: Faire suer {oignon} et {ail} avec {huile-neutre}, jusqu’à ce que l’oignon soit translucide.
        duree_min: 6
      - texte: Ajouter {boeuf-hache} à feu vif en l’émiettant, jusqu’à ce que la viande soit brune, sans rose.
        duree_min: 7
      - texte: Ajouter {concentre-de-tomate}, {bouillon}, {sel-viande} et {poivre-noir}, puis mijoter, jusqu’à ce que la viande soit juteuse, sans liquide au fond.
        duree_min: 10
      - texte: Retirer du feu et mélanger avec {persil-plat}.
        duree_min: 1
  - titre: Le gratin
    duree_min: 40
    etapes:
      - texte: Étaler la viande dans le plat, couvrir de purée, strier à la fourchette et parsemer avec {gruyere}.
        duree_min: 5
      - texte: Cuire au four à 200 °C, jusqu’à ce que le dessus soit doré et que les bords bouillonnent.
        duree_min: 30
      - texte: Laisser reposer avant de servir.
        duree_min: 5

conservation:
  - 3 jours au réfrigérateur, couvert.
  - 2 mois au congélateur, en parts.
  - Pour réchauffer, 25 min au four à 170 °C.

si_ca_rate:
  - probleme: La purée est collante.
    solution: "Elle a été mixée : écrasez toujours à la main ou au moulin."
  - probleme: Le fond est noyé.
    solution: "La viande n’a pas assez réduit : laissez-la 5 min de plus à découvert."

remplacer:
  - de: bœuf haché
    vers: reste de pot-au-feu ou de rôti haché
    ratio: "1:1"
    effet: La version d’origine, plus parfumée. Ajoutez un peu de bouillon.
  - de: bœuf haché
    vers: lentilles brunes cuites
    ratio: "1:1"
    effet: Version sans viande, avec un bouillon de légumes.

variantes:
  - nom: Parmentier de canard
    texte: Remplacez le bœuf et la tomate par du confit de canard effiloché.

conseils:
  - Choisissez une pomme de terre farineuse, comme la bintje ou l’agria.

sources:
  - titre: Hachis parmentier
    auteur: Chef Philippe, Meilleur du Chef
    url: https://meilleurduchef.com/fr/recette/hachis-parmentier.html
    niveau: B
    consulte_le: 2026-12-25
  - titre: Hachis Parmentier
    auteur: NPR
    url: https://www.npr.org/130975488
    niveau: B
    consulte_le: 2026-12-25
---

Le plat porte le nom d’Antoine Parmentier, apothicaire du XVIIIe siècle, qui a fait accepter la pomme de terre en France contre les famines.

C’est au départ un plat de restes, fait avec la viande d’un pot-au-feu. Cette fiche prend du bœuf haché, plus courant aujourd’hui, et le mouille de bouillon pour qu’il ne sèche pas. Une source met deux couches de purée, l’autre une seule : une couche suffit.
