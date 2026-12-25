---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: risotto-a-la-milanaise
langue: fr
titre: Risotto à la milanaise
nom_origine:
  texte: risotto alla milanese
  langue: it
region: mediterranee
origine: [Milan, Italie]
type: plat
statut: brouillon
accroche: Un riz crémeux et doré au safran, lié au beurre et au parmesan.
portions: 4
preparation_min: 10
cuisson_min: 30
niveau: moyen
prix: 2
materiel: [sauteuse, petite casserole, louche]
mots_cles: [risotto, riz, safran, Milan, Italie, parmesan]

ingredients:
  - groupe: Le risotto
    liste:
      - { id: bouillon, nom: bouillon de bœuf ou de volaille, quantite: 1, unite: l }
      - { id: safran, nom: safran, quantite: 3, unite: pincee }
      - { id: beurre, nom: beurre, quantite: 40, unite: g }
      - { id: oignon, nom: oignon, pluriel: oignons, detail: "petit, haché très fin", quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: riz, nom: riz carnaroli ou arborio, quantite: 320, unite: g }
      - { id: vin-blanc, nom: vin blanc sec, quantite: 10, unite: cl }
  - groupe: La liaison
    liste:
      - { id: beurre-fin, lexique: beurre, nom: beurre froid, detail: en dés, quantite: 40, unite: g }
      - { id: parmesan, nom: parmesan râpé, quantite: 80, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: pincee, regle: a_gouter }

temps:
  - titre: Le risotto
    duree_min: 30
    etapes:
      - texte: Chauffer {bouillon} dans la petite casserole, puis infuser {safran} dans une louche, jusqu’à ce que le liquide soit jaune vif.
        duree_min: 3
      - texte: Faire suer {oignon} avec {beurre} à feu doux, jusqu’à ce que l’oignon soit fondant, sans colorer.
        duree_min: 6
      - texte: Ajouter {riz} et remuer, jusqu’à ce que les grains soient chauds et nacrés.
        duree_min: 2
      - texte: Verser {vin-blanc}, jusqu’à ce que le vin soit évaporé.
        duree_min: 1
      - texte: Ajouter le bouillon louche par louche en remuant, jusqu’à ce que le riz soit tendre, encore ferme au cœur.
        duree_min: 17
        note: verser le safran à mi-cuisson
  - titre: La liaison
    duree_min: 3
    etapes:
      - texte: Retirer du feu et battre avec {beurre-fin} et {parmesan}, jusqu’à ce que le risotto coule doucement dans l’assiette.
        duree_min: 1
      - texte: Goûter, ajouter {sel} si besoin et laisser reposer à couvert.
        duree_min: 2

conservation:
  - 2 jours au réfrigérateur, refroidi en moins d’une heure.
  - "Il ne se réchauffe pas bien : faites-en des boulettes ou une galette à la poêle, bien chaudes à cœur."

si_ca_rate:
  - probleme: Le risotto est sec.
    solution: "Ajoutez une louche de bouillon chaud hors du feu : il doit rester coulant."
  - probleme: Le riz est cru au cœur.
    solution: "Le bouillon était froid : gardez-le frémissant tout du long."

remplacer:
  - de: vin blanc
    vers: bouillon et un filet de citron
    ratio: "1:1"
    effet: Sans alcool, presque aussi vif.
  - de: bouillon de bœuf
    vers: bouillon de légumes
    ratio: "1:1"
    effet: Plus léger. Pour un plat végétarien, prenez aussi un fromage sans présure animale.

variantes:
  - nom: À la moelle
    texte: "La version la plus ancienne : faites fondre 20 g de moelle de bœuf avec le beurre du début."

conseils:
  - Il accompagne l’osso buco, mais se sert aussi seul, en plat.

sources:
  - titre: Risotto alla milanese
    auteur: Dissapore
    url: https://www.dissapore.com/ricette/risotto-alla-milanese/
    niveau: B
    consulte_le: 2026-12-25
  - titre: "È giallo : la ricetta del risotto alla milanese"
    auteur: Gastronomika, Linkiesta
    url: https://www.linkiesta.it/2025/03/la-ricetta-del-risotto-alla-milanese/
    niveau: B
    consulte_le: 2026-12-25
---

Milan a donné à ce plat sa dénomination communale en 2007. Dans les années 1980, le chef Gualtiero Marchesi l’a rendu célèbre en le servant avec une feuille d’or.

Les sources s’accordent sur 320 g de riz pour 1 l de bouillon, l’oignon et le safran. Elles diffèrent sur la moelle, le vin et le fromage. Cette fiche met du vin, laisse la moelle en variante et prend du parmesan.
