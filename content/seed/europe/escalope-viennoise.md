---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: escalope-viennoise
langue: fr
titre: Escalope viennoise
nom_origine:
  texte: Wiener Schnitzel
  langue: de
region: europe
origine: [Vienne, Autriche]
type: plat
statut: brouillon
accroche: De fines escalopes de veau dans une croûte dorée et soufflée, avec un quartier de citron.
portions: 4
preparation_min: 20
cuisson_min: 15
niveau: facile
prix: 3
materiel: [rouleau à pâtisserie, trois assiettes creuses, grande poêle, papier absorbant]
mots_cles: [escalope viennoise, schnitzel, escalope panée, veau, Autriche, Vienne]

ingredients:
  - groupe: L’escalope
    liste:
      - { id: veau, nom: escalopes de veau, detail: 4 tranches fines, quantite: 600, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: farine-de-ble, nom: farine de blé, quantite: 80, unite: g }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 2, unite: piece, regle: entier_ou_moitie }
      - { id: chapelure, nom: chapelure, quantite: 150, unite: g }
      - { id: huile-neutre, nom: huile neutre, elision: true, detail: pour la cuisson, quantite: 30, unite: cl }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }
      - { id: citron, nom: citron, pluriel: citrons, detail: en quartiers, quantite: 1, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: La panure
    duree_min: 15
    etapes:
      - texte: Aplatir {veau} entre deux feuilles de papier cuisson, jusqu’à ce que les escalopes aient 4 mm d’épaisseur.
        duree_min: 6
      - texte: Saler les deux faces avec {sel}, puis passer dans {farine-de-ble}.
        duree_min: 3
        note: secouer l’excédent
      - texte: Tremper dans {oeuf} battus, puis dans {chapelure}, jusqu’à ce qu’il n’y ait plus de zone humide.
        duree_min: 5
        note: sans appuyer
  - titre: La cuisson
    duree_min: 15
    etapes:
      - texte: Chauffer {huile-neutre} et {beurre} dans la poêle, jusqu’à ce qu’une miette de chapelure grésille.
        duree_min: 3
      - texte: Cuire deux escalopes à la fois en arrosant le dessus de graisse chaude, jusqu’à ce que le dessous soit doré.
        duree_min: 3
      - texte: Retourner sans piquer, jusqu’à ce que la croûte soit dorée des deux côtés.
        duree_min: 2
      - texte: Égoutter sur du papier absorbant et servir avec {citron}.
        duree_min: 1

conservation:
  - 1 jour au réfrigérateur. La croûte ramollit.
  - 2 mois au congélateur, panées et crues, séparées par du papier.
  - Pour réchauffer, 8 min au four à 200 °C, sur une grille.

si_ca_rate:
  - probleme: La panure se détache.
    solution: Panez au dernier moment et ne tassez pas la chapelure.
  - probleme: La croûte est grasse.
    solution: "La graisse n’était pas assez chaude : attendez qu’une miette grésille."

remplacer:
  - de: veau
    vers: escalopes de dinde, de poulet ou de porc
    ratio: "1:1"
    effet: Moins cher, à bien cuire. À Vienne, on dit alors « à la viennoise ».
  - de: chapelure
    vers: flocons de maïs écrasés
    ratio: "1:1"
    effet: "Plus croustillant. Vérifiez le paquet : beaucoup contiennent du malt d’orge."

variantes:
  - nom: Cordon-bleu
    texte: Glissez une tranche de jambon et une de gruyère entre deux escalopes fines avant de paner.

conseils:
  - Servez avec une salade de pommes de terre ou des pommes de terre au persil.
  - "Le beurre clarifié remplace l’huile et le beurre : c’est le choix des restaurants de Vienne."

sources:
  - titre: Wiener Schnitzel
    auteur: Office national du tourisme autrichien
    url: https://www.austria.info/en-gb/recipes/wiener-schnitzel/
    niveau: A
    consulte_le: 2026-12-25
  - titre: Original Wiener Schnitzel
    auteur: Figlmüller
    url: https://www.figlmueller.at/en/recipes/original-wiener-schnitzel/
    niveau: A
    consulte_le: 2026-12-25
---

Une légende attribue la recette au maréchal Radetzky, qui l’aurait rapportée de Milan en 1857. Mais le nom « Wiener Schnitzel » apparaît déjà en 1831.

Les sources s’accordent sur le veau aplati, la farine, l’œuf et la chapelure, dans cet ordre, et sur assez de graisse pour que la viande flotte. L’une ne jure que par le beurre clarifié, l’autre accepte l’huile avec un peu de beurre : c’est le choix de cette fiche.
