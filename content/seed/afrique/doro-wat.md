---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: doro-wat
langue: fr
titre: Doro wat
nom_origine:
  texte: ዶሮ ወጥ
  transcription: doro wäṭ
  langue: am
region: afrique
origine: [Éthiopie]
type: plat
statut: brouillon
accroche: Un ragoût de poulet rouge sombre, tout en oignons fondus et en berbéré, avec des œufs durs.
portions: 6
preparation_min: 30
cuisson_min: 120
niveau: moyen
prix: 2
materiel: [cocotte avec couvercle, mixeur, casserole]
mots_cles: [doro wat, doro wot, Éthiopie, berbéré, ragoût, poulet, injera, fête]

ingredients:
  - groupe: Le ragoût
    liste:
      - { id: oignon, nom: oignon rouge ou jaune, quantite: 1, unite: kg }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 3, unite: c_soupe }
      - { id: ghee, nom: ghee ou niter kibbeh, quantite: 60, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: râpées, quantite: 5, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: râpé, quantite: 20, unite: g }
      - { id: berbere, nom: berbéré, quantite: 4, unite: c_soupe }
      - { id: eau, nom: eau, quantite: 40, unite: cl }
      - { id: poulet, nom: cuisses et pilons de poulet, detail: sans la peau, quantite: 1.2, unite: kg }
      - { id: citron, nom: citron, pluriel: citrons, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: sel, nom: sel, quantite: 2, unite: c_cafe, regle: a_gouter }
      - { id: cardamome-moulue, lexique: cardamome, nom: cardamome moulue, quantite: 0.5, unite: c_cafe }
      - { id: oeuf, nom: œuf, pluriel: œufs, quantite: 6, unite: piece, regle: entier_ou_moitie }
  - groupe: Le service
    liste:
      - { id: injera, nom: injera ou pain plat, pluriel: injeras ou pains plats, quantite: 6, unite: piece }

temps:
  - titre: La base
    duree_min: 60
    etapes:
      - texte: Hacher {oignon} très finement au mixeur, sans en faire une purée.
        duree_min: 5
      - texte: Frotter {poulet} avec le jus de {citron} et la moitié du sel.
        duree_min: 5
      - texte: Cuire l’oignon à sec et à couvert, à feu doux, jusqu’à ce qu’il ait fondu et blondi.
        duree_min: 35
        note: remuer souvent
      - texte: Ajouter {huile-neutre}, {ghee}, {ail} et {gingembre}, jusqu’à ce que l’ail embaume.
        duree_min: 2
      - texte: Ajouter {berbere} et un peu de l’eau, jusqu’à ce que la pâte soit rouge sombre et brillante.
        duree_min: 12
  - titre: Le mijotage
    duree_min: 60
    etapes:
      - texte: Ajouter le poulet, {eau} et {sel}, puis mijoter à couvert, jusqu’à ce que la viande se détache de l’os.
        duree_min: 40
        note: "avec une sonde : 74 °C au plus épais"
      - texte: Cuire {oeuf} dans l’eau bouillante, jusqu’à ce que le jaune soit ferme.
        duree_min: 10
        note: puis écaler et entailler
      - texte: Ajouter les œufs et {cardamome-moulue}, puis mijoter à découvert, jusqu’à ce que la sauce soit épaisse.
        duree_min: 10
      - texte: Servir sur {injera}.
        duree_min: 1

conservation:
  - "3 jours au réfrigérateur : il est meilleur le lendemain."
  - 3 mois au congélateur, sans les œufs.
  - Pour réchauffer, 15 min à feu doux avec un peu d’eau, bien chaud à cœur.

si_ca_rate:
  - probleme: Les oignons accrochent.
    solution: Baissez le feu et ajoutez une cuillère d’eau à la fois, jamais plus.
  - probleme: C’est trop fort.
    solution: Servez avec du yaourt ou du fromage frais, et mettez moitié paprika la prochaine fois.

remplacer:
  - de: berbéré
    vers: paprika, Cayenne, gingembre et fenugrec moulus
    ratio: "4 c. à soupe pour 3 c. à soupe"
    effet: Trois quarts de paprika. Moins complexe, moins fort.
  - de: ghee
    vers: huile neutre
    ratio: "60 g pour 4 c. à soupe"
    effet: Sans lait.
  - de: injera
    vers: crêpes de sarrasin ou riz
    ratio: "1:1"
    effet: Moins acide, mais éponge bien la sauce.

variantes:
  - nom: Misir wat
    texte: La même base avec 300 g de lentilles corail, 25 min, sans viande ni œufs.

conseils:
  - "La force du berbéré change selon la marque : commencez par la moitié et goûtez."

sources:
  - titre: Slow-Cooked Spicy Chicken With Hard-Boiled Eggs (Doro Wat)
    auteur: Yohanis Gebreyesus et Jeff Koehler, Saveur
    url: https://www.saveur.com/slow-cooked-spicy-chicken-with-hard-boiled-eggs-recipe/
    niveau: A
    consulte_le: 2026-12-25
  - titre: Ethiopian red chicken stew (doro wat)
    auteur: Karim Degal, SBS Food
    url: https://www.sbs.com.au/food/recipe/ethiopian-red-chicken-stew-doro-wat/lyek5gvu8
    niveau: B
    consulte_le: 2026-12-25
---

C’est le plat le plus connu d’Éthiopie. La version de fête prend un poulet entier, une douzaine d’œufs et des kilos d’oignons.

Les sources s’accordent sur les oignons cuits longtemps sans matière grasse, le berbéré et le beurre épicé. L’une met 3 kg d’oignons pour huit, l’autre 450 g pour quatre : cette fiche prend entre les deux.
