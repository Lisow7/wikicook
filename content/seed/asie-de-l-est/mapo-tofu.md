---
# Fiche d'amorçage (SPEC § 6.4). Format décrit dans content/README.md.
slug: mapo-tofu
langue: fr
titre: Mapo tofu
nom_origine:
  texte: 麻婆豆腐
  transcription: mápó dòufu
  langue: zh
region: asie-de-l-est
origine: [Chengdu, Sichuan, Chine]
type: plat
statut: brouillon
accroche: Du tofu tendre dans une sauce rouge et brillante, qui pique et qui picote.
portions: 4
preparation_min: 15
cuisson_min: 20
niveau: moyen
prix: 1
materiel: [wok ou grande poêle, casserole, écumoire]
mots_cles: [mapo tofu, mapo doufu, tofu, Sichuan, Chine, piment, rapide]

ingredients:
  - groupe: Le tofu
    liste:
      - { id: tofu, nom: tofu tendre, detail: en dés de 2 cm, quantite: 600, unite: g }
      - { id: sel, nom: sel, quantite: 1, unite: c_cafe, regle: a_gouter }
  - groupe: La sauce
    liste:
      - { id: poivre-du-sichuan, nom: grains de poivre du Sichuan, quantite: 2, unite: c_cafe }
      - { id: huile-neutre, nom: huile neutre, elision: true, quantite: 4, unite: c_soupe }
      - { id: boeuf-hache, nom: bœuf haché, quantite: 150, unite: g }
      - { id: doubanjiang, nom: doubanjiang (pâte de fèves pimentée), quantite: 2, unite: c_soupe }
      - { id: haricots-noirs-fermentes, nom: haricots noirs fermentés, detail: rincés et hachés, quantite: 1, unite: c_soupe }
      - { id: ail, nom: gousse d’ail, pluriel: gousses d’ail, detail: hachées, quantite: 3, unite: piece, regle: entier_ou_moitie }
      - { id: gingembre, nom: gingembre frais, detail: haché, quantite: 15, unite: g }
      - { id: piment-en-poudre, lexique: piment-rouge-seche, nom: piment rouge en poudre, quantite: 1, unite: c_cafe, regle: a_gouter }
      - { id: bouillon, nom: bouillon, quantite: 25, unite: cl }
      - { id: sauce-soja, nom: sauce soja, quantite: 2, unite: c_cafe }
      - { id: sucre, nom: sucre, quantite: 1, unite: c_cafe }
      - { id: fecule-de-mais, nom: fécule de maïs, quantite: 2, unite: c_cafe }
      - { id: eau, nom: eau, quantite: 3, unite: c_soupe }
      - { id: ciboule, nom: ciboule ou oignon nouveau, pluriel: ciboules ou oignons nouveaux, detail: en rondelles, quantite: 3, unite: piece, regle: entier_ou_moitie }

temps:
  - titre: Le tofu
    duree_min: 8
    etapes:
      - texte: Griller {poivre-du-sichuan} à sec dans le wok, jusqu’à ce que le parfum monte, puis écraser finement.
        duree_min: 2
      - texte: Pocher {tofu} dans l’eau frémissante avec {sel}, jusqu’à ce que les dés soient chauds à cœur.
        duree_min: 5
        note: puis égoutter avec douceur
  - titre: La sauce
    duree_min: 15
    etapes:
      - texte: Chauffer {huile-neutre} et saisir {boeuf-hache}, jusqu’à ce que la viande soit brune et croustillante.
        duree_min: 4
      - texte: Baisser le feu et frire {doubanjiang}, jusqu’à ce que l’huile devienne rouge.
        duree_min: 2
      - texte: Ajouter {haricots-noirs-fermentes}, {ail}, {gingembre} et {piment-en-poudre}, jusqu’à ce que l’ail embaume.
        duree_min: 1
      - texte: Verser {bouillon}, {sauce-soja}, {sucre} et le tofu, puis mijoter sans remuer, jusqu’à ce que la sauce bouillonne.
        duree_min: 5
        note: pousser le tofu avec le dos de la cuillère
      - texte: Délayer {fecule-de-mais} dans {eau} et verser, jusqu’à ce que la sauce soit brillante et épaisse.
        duree_min: 1
      - texte: Parsemer de {ciboule} et du poivre du Sichuan écrasé.
        duree_min: 1

conservation:
  - "3 jours au réfrigérateur. Ne se congèle pas : le tofu devient spongieux."
  - Pour réchauffer, 5 min à feu doux avec une cuillère d’eau.

si_ca_rate:
  - probleme: Le tofu se casse.
    solution: "Pochez-le d’abord dans l’eau salée : il se raffermit."
  - probleme: C’est trop salé.
    solution: Le doubanjiang et les haricots noirs le sont déjà. Ajoutez du bouillon et servez avec du riz sans sel.

remplacer:
  - de: bœuf haché
    vers: shiitakés hachés
    ratio: "1:1"
    effet: Version sans viande, avec un bouillon de légumes.
  - de: doubanjiang
    vers: gochujang et 1 c. à café de sauce soja
    ratio: "1:1"
    effet: Plus sucré, moins fort. Contient du soja et souvent du blé.
  - de: poivre du Sichuan
    vers: poivre noir et zeste de citron
    ratio: "1:1"
    effet: Le parfum, sans le picotement.

variantes:
  - nom: À la japonaise
    texte: "Le mabo dofu : du porc, moins de piment et pas de poivre du Sichuan."

conseils:
  - Servez avec un grand bol de riz blanc.

sources:
  - titre: Fuchsia Dunlop’s mapo tofu
    auteur: Fuchsia Dunlop, SBS Food
    url: https://www.sbs.com.au/food/recipe/fuchsia-dunlops-mapo-tofu/fwvcw6ya9
    niveau: A
    consulte_le: 2026-12-25
  - titre: Mapo Tofu’s Fiery Path to World Domination
    auteur: Cathy Erway, Saveur
    url: https://www.saveur.com/story/food/mapo-tofus-fiery-path-to-world-domination/
    niveau: B
    consulte_le: 2026-12-25
  - titre: Mapo Tofu
    auteur: Nagi Maehashi, RecipeTin Eats
    url: https://www.recipetineats.com/mapo-tofu/
    niveau: B
    consulte_le: 2026-12-25
---

Le plat porte le surnom de sa cuisinière, madame Chen, qui tenait un restaurant de tofu à Chengdu à la fin du XIXe siècle. « Ma po » veut dire à peu près « la vieille au visage grêlé ».

Les sources s’accordent sur la pâte de fèves de Pixian, les haricots noirs fermentés et le poivre du Sichuan. La viande est du bœuf à l’origine, souvent du porc aujourd’hui. L’une choisit du tofu ferme, l’autre du tofu soyeux : cette fiche prend entre les deux.
