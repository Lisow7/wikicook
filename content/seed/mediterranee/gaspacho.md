---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: gaspacho
langue: fr
titre: Gaspacho andalou
nom_origine:
  texte: gazpacho andaluz
  langue: es
region: mediterranee
origine: [Espagne, Andalousie]
type: entree
statut: brouillon
accroche: Une soupe froide de tomates mûres, de concombre et de poivron, à boire bien glacée.
portions: 6
preparation_min: 20
cuisson_min: 0
niveau: facile
prix: 1
materiel: [mixeur, passoire fine, saladier]
mots_cles: [gaspacho, soupe froide, tomate, été, sans cuisson, végan]

ingredients:
  - groupe: La soupe
    liste:
      - { id: tomate, nom: tomates bien mûres, quantite: 1, unite: kg }
      - { id: concombre, nom: concombre, pluriel: concombres, detail: épluché, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: poivron, nom: petit poivron vert, pluriel: petits poivrons verts, quantite: 1, unite: piece }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, quantite: 1, unite: piece, regle: entier_ou_moitie }
      - { id: pain, nom: pain rassis, detail: sans la croûte, quantite: 60, unite: g }
      - { id: huile-d-olive, nom: huile d’olive, elision: true, quantite: 5, unite: c_soupe }
      - { id: vinaigre, nom: vinaigre de Xérès, quantite: 2, unite: c_soupe }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: eau, nom: eau, detail: très froide, quantite: 20, unite: cl }

temps:
  - titre: La soupe
    duree_min: 20
    etapes:
      - texte: Couper {tomate}, {concombre} et {poivron} en gros morceaux.
        duree_min: 5
        note: garder un peu de chaque pour la garniture
      - texte: Écraser {pain} avec les tomates et {sel}, jusqu’à ce que le pain soit trempé de jus.
        duree_min: 5
      - texte: Mixer avec le concombre, le poivron, {ail}, {vinaigre} et {eau}, jusqu’à ce que la soupe soit lisse.
        duree_min: 3
      - texte: Verser {huile-d-olive} en filet, mixeur en marche, jusqu’à ce que la soupe pâlisse et épaississe.
        duree_min: 1
      - texte: Passer dans la passoire en pressant, jusqu’à ce qu’il ne reste que les peaux.
        duree_min: 5
  - titre: Le repos
    duree_min: 120
    etapes:
      - texte: Laisser au réfrigérateur, jusqu’à ce que la soupe soit bien froide.
        duree_min: 120
        note: goûter le sel et le vinaigre avant de servir

conservation:
  - 2 jours au réfrigérateur, dans une bouteille fermée.
  - "À secouer avant de servir : la soupe se sépare un peu."

si_ca_rate:
  - probleme: Il est fade.
    solution: "Les tomates manquaient de goût : ajoutez du sel, une cuillère de vinaigre et 1 c. à café de concentré de tomate."
  - probleme: Il est trop épais.
    solution: Allongez avec de l’eau glacée, jamais avec des glaçons, qui le diluent.

remplacer:
  - de: pain rassis
    vers: amandes mondées
    ratio: "60 g pour 40 g"
    effet: Sans pain, plus doux. Contient des fruits à coque.
  - de: vinaigre de Xérès
    vers: vinaigre de vin
    ratio: "1:1"
    effet: Moins rond, un peu plus piquant.

variantes:
  - nom: Salmorejo
    texte: La version de Cordoue, sans concombre ni poivron, avec trois fois plus de pain et de l’œuf dur.

conseils:
  - Servez avec des petits dés de légumes, des croûtons et de l’œuf dur.

sources:
  - titre: Receta de gazpacho andaluz tradicional
    auteur: Pakus, Directo al Paladar
    url: https://www.directoalpaladar.com/recetas-de-sopas-y-cremas/receta-de-gazpacho-andaluz-tradicional
    niveau: B
    consulte_le: 2026-12-25
  - titre: Gazpacho
    auteur: Turespaña, spain.info
    url: https://www.spain.info/es/receta/gazpacho/
    niveau: A
    consulte_le: 2026-12-25
---

Le gaspacho vient d’Andalousie, où l’on en garde un pichet au frais tout l’été. Le pain rassis, l’huile et le vinaigre en sont le socle.

Les deux sources partent de 1 kg de tomates et de 50 à 100 g de pain. L’une mixe le concombre, l’autre le sert en dés à part : cette fiche fait les deux.
