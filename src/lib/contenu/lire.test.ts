import { describe, expect, it } from "vitest";
import { FicheInvalide, lireFiche } from "./lire";

const fiche = (enTete: string, corps = "Un paragraphe.\n\nUn autre,\nsur deux lignes.") => `---
slug: essai
langue: fr
titre: Essai
region: asie-du-sud
origine: [Inde]
type: plat
statut: brouillon
accroche: Une accroche.
portions: 2
preparation_min: 5
cuisson_min: 10
niveau: facile
prix: 1
ingredients:
  - groupe: Tout
    liste:
      - { id: riz, nom: riz, quantite: 100, unite: g }
temps:
  - titre: Cuisson
    duree_min: 10
    etapes:
      - texte: Cuire {riz}, jusqu’à ce qu’il soit tendre.
sources:
  - { titre: Livre, auteur: Quelqu’un, url: "https://exemple.org/", niveau: B, consulte_le: 2026-12-12 }
${enTete}
---
${corps}`;

const problemes = (brut: string): string[] => {
  try {
    lireFiche(brut);
    return [];
  } catch (e) {
    if (e instanceof FicheInvalide) return e.problemes;
    throw e;
  }
};

describe("lireFiche", () => {
  it("lit une fiche valide et découpe l'histoire en paragraphes", () => {
    const f = lireFiche(fiche(""));
    expect(f.titre).toBe("Essai");
    expect(f.ingredients[0]?.liste[0]?.regle).toBe("cuisine");
    expect(f.histoire).toEqual(["Un paragraphe.", "Un autre, sur deux lignes."]);
  });

  it("refuse un fichier sans en-tête ou au YAML illisible", () => {
    expect(problemes("Pas d'en-tête")).toEqual(["en-tête YAML introuvable (--- … ---)"]);
    expect(problemes("---\ntitre: [\n---\n")[0]).toMatch(/^YAML illisible/);
  });

  it("refuse un champ inconnu et un statut « vérifiée »", () => {
    expect(problemes(fiche("couleur: rouge")).join()).toMatch(/couleur/);
    expect(problemes(fiche("").replace("statut: brouillon", "statut: verifiee")).join()).toMatch(
      /relecture/,
    );
  });

  it("refuse une dose inconnue, un ingrédient inutilisé ou sans pluriel", () => {
    const inconnue = fiche("").replace("Cuire {riz}", "Cuire {pates}");
    expect(problemes(inconnue)).toEqual([
      "temps 1, étape 1 : dose « pates » inconnue",
      "ingrédient « riz » utilisé dans aucune étape",
    ]);
    const piece = fiche("").replace("quantite: 100, unite: g", "quantite: 1, unite: piece");
    expect(problemes(piece)).toEqual(["ingrédient « riz » compté à la pièce sans forme plurielle"]);
  });

  it("refuse un ingrédient en double et une source non https", () => {
    const double = fiche("").replace(
      "      - { id: riz, nom: riz, quantite: 100, unite: g }",
      "      - { id: riz, nom: riz, quantite: 100, unite: g }\n      - { id: riz, nom: riz, quantite: 1, unite: g }",
    );
    expect(problemes(double)).toContain("ingrédient « riz » en double");
    expect(
      problemes(fiche("").replace("https://exemple.org/", "http://exemple.org/")).join(),
    ).toMatch(/sources\.0\.url/);
  });
});
