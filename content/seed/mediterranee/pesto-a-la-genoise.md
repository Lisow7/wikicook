---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: pesto-a-la-genoise
langue: fr
titre: Pesto à la génoise
nom_origine:
  texte: Pesto alla genovese
  langue: it
region: mediterranee
origine: [Gênes, Italie]
type: base
statut: brouillon
accroche: Une sauce crue au basilic, aux pignons et au fromage, prête en un quart d’heure.
portions: 4
preparation_min: 15
cuisson_min: 0
niveau: facile
prix: 2
materiel: [mortier ou mixeur, râpe]
mots_cles: [pesto, basilic, Gênes, Italie, pâtes, sauce, pignons, rapide]

ingredients:
  - groupe: Le pesto
    liste:
      - { id: basilic, nom: feuilles de basilic, quantite: 60, unite: g }
      - { id: pignon-de-pin, nom: pignons de pin, quantite: 30, unite: g }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: gros-sel, lexique: sel, nom: gros sel, quantite: 0.5, unite: c_cafe, regle: a_gouter }
      - { id: parmesan, nom: parmesan râpé, quantite: 50, unite: g }
      - { id: pecorino, nom: pecorino râpé, quantite: 20, unite: g }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 10, unite: cl }

temps:
  - titre: Le pesto
    duree_min: 15
    etapes:
      - texte: Rincer {basilic} à l’eau froide, puis sécher dans un torchon sans froisser, jusqu’à ce que les feuilles soient bien sèches.
        duree_min: 3
      - texte: Piler {ail}, {gros-sel} et {pignon-de-pin}, jusqu’à obtenir une crème.
        duree_min: 3
      - texte: Ajouter le basilic peu à peu en tournant le pilon contre les bords, jusqu’à ce qu’un jus vert vif apparaisse.
        duree_min: 5
      - texte: Incorporer {parmesan} et {pecorino}, puis {huile-d-olive} en filet, jusqu’à ce que la sauce soit crémeuse.
        duree_min: 3

conservation:
  - 4 jours au réfrigérateur, dans un bocal, couvert d’huile.
  - 3 mois au congélateur, en petits cubes, sans le fromage.

si_ca_rate:
  - probleme: Le pesto noircit.
    solution: "Il a chauffé ou pris l’air : travaillez vite, avec un bol et des lames froids, et couvrez d’huile."
  - probleme: Il est amer.
    solution: "L’huile trop fruitée devient amère au mixeur : ajoutez-la à la fin, à la main."

remplacer:
  - de: pignons
    vers: amandes ou noix de cajou
    ratio: "1:1"
    effet: Moins cher, tout aussi crémeux. Contient des fruits à coque.
  - de: pecorino
    vers: parmesan
    ratio: "1:1"
    effet: Plus doux, moins salé.
  - de: parmesan et pecorino
    vers: levure maltée et une pincée de sel
    ratio: "70 g pour 4 c. à soupe"
    effet: Sans fromage, goût de noisette. La levure maltée contient souvent du gluten.

variantes:
  - nom: Aux haricots verts et pommes de terre
    texte: "À Gênes, on les cuit dans l’eau des pâtes : 100 g de chaque pour 400 g de pâtes."
  - nom: Pistou
    texte: "En Provence, sans pignons : ail, basilic, huile, et parfois du fromage, dans une soupe de légumes."

conseils:
  - Comptez cette dose pour 400 g de pâtes. Détendez avec un peu d’eau de cuisson, hors du feu.
  - Au mixeur, donnez de petites impulsions.

sources:
  - titre: Pesto alla genovese
    auteur: Italia.it, site officiel du tourisme italien
    url: https://www.italia.it/it/liguria/cosa-fare/pesto-alla-genovese
    niveau: A
    consulte_le: 2026-12-25
  - titre: Pesto al mortaio, la ricetta di Roberto Panizza
    auteur: Scatti di Gusto
    url: https://www.scattidigusto.it/pesto-al-mortaio-la-ricetta-di-roberto-panizza-da-fare-a-casa/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Pesto Genovese, the recipe
    auteur: Mangiare in Liguria
    url: https://www.mangiareinliguria.it/pesto-genovese/pesto-genovese-recipe
    niveau: B
    consulte_le: 2026-12-25
---

La recette apparaît par écrit dans les années 1860, dans la « Cuciniera genovese » des Ratto. Elle descend d’une sauce médiévale à l’ail et aux noix, l’agliata.

Les sources s’accordent sur sept ingrédients : basilic, pignons, ail, gros sel, parmesan, pecorino et huile. L’ail varie beaucoup, d’une gousse à trois par personne ; cette fiche n’en met qu’une.
