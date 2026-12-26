import { describe, expect, it } from "vitest";
import {
  couperGuet,
  doseAffichee,
  doseDansPhrase,
  enToutesLettres,
  etapeEnTexte,
  quantiteExacte,
  segmenterEtape,
  type IngredientDose,
} from "./doses";

const ing = (o: Partial<IngredientDose> = {}): IngredientDose => ({
  nom: "toor dal",
  quantite: 200,
  unite: "g",
  regle: "cuisine",
  ...o,
});

describe("doseAffichee", () => {
  it("garde la dose d'origine au facteur 1, avec une espace insécable", () => {
    expect(doseAffichee(ing(), 1, "fr")).toEqual({
      quantite: "200\u00a0g",
      nom: "toor dal",
      aGouter: false,
    });
  });

  it("recalcule et arrondit comme en cuisine", () => {
    expect(doseAffichee(ing(), 1.5, "fr").quantite).toBe("300\u00a0g");
    expect(doseAffichee(ing({ quantite: 0.5, unite: "c_cafe" }), 1.5, "fr").quantite).toBe(
      "¾\u00a0c. à café",
    );
  });

  it("accorde le nom des ingrédients comptés à la pièce", () => {
    const tomate = ing({
      nom: "tomate",
      pluriel: "tomates",
      quantite: 2,
      unite: "piece",
      regle: "entier_ou_moitie",
    });
    expect(doseAffichee(tomate, 1, "fr")).toMatchObject({ quantite: "2", nom: "tomates" });
    expect(doseAffichee(tomate, 0.5, "fr")).toMatchObject({ quantite: "1", nom: "tomate" });
    // En français, 1,5 reste au singulier.
    expect(doseAffichee(tomate, 0.75, "fr")).toMatchObject({
      quantite: "1\u00a0et\u00a0½",
      nom: "tomate",
    });
    expect(doseAffichee(tomate, 0.75, "en")).toMatchObject({ nom: "tomates" });
  });

  it("garde le nom singulier sans forme plurielle connue", () => {
    expect(doseAffichee(ing({ unite: "piece", quantite: 2, nom: "ail" }), 1, "fr").nom).toBe("ail");
  });

  it("accorde les unités qui ont un pluriel", () => {
    const pincee = ing({ nom: "sel", quantite: 1, unite: "pincee", regle: "a_gouter" });
    expect(doseAffichee(pincee, 1, "fr")).toEqual({
      quantite: "1\u00a0pincée",
      nom: "sel",
      aGouter: true,
    });
    expect(doseAffichee(pincee, 2, "fr").quantite).toBe("2\u00a0pincées");
    expect(doseAffichee(pincee, 2, "en").quantite).toBe("2\u00a0pinches");
    expect(doseAffichee(ing({ quantite: 1, unite: "c_soupe" }), 1, "en").quantite).toBe(
      "1\u00a0tbsp",
    );
  });
});

describe("doseDansPhrase", () => {
  it("relie la quantité au nom avec « de » ou « d’ »", () => {
    expect(doseDansPhrase(ing(), 1, "fr")).toBe("200 g de toor dal");
    expect(doseDansPhrase(ing({ nom: "eau", quantite: 750, unite: "ml" }), 1, "fr")).toBe(
      "750 ml d’eau",
    );
    expect(
      doseDansPhrase(
        ing({ nom: "asa-fœtida", quantite: 1, unite: "pincee", regle: "a_gouter" }),
        1,
        "fr",
      ),
    ).toBe("1 pincée d’asa-fœtida");
  });

  it("respecte une élision forcée (h muet) ou refusée", () => {
    expect(doseDansPhrase(ing({ nom: "huile", unite: "ml", elision: true }), 1, "fr")).toBe(
      "200 ml d’huile",
    );
    expect(doseDansPhrase(ing({ nom: "ail", elision: false }), 1, "fr")).toBe("200 g de ail");
  });

  it("n’ajoute rien entre la quantité et un ingrédient compté à la pièce", () => {
    const tomate = ing({ nom: "tomate", pluriel: "tomates", quantite: 2, unite: "piece" });
    expect(doseDansPhrase(tomate, 1.5, "fr")).toBe("3 tomates");
  });

  it("écrit simplement la quantité et le nom en anglais", () => {
    expect(doseDansPhrase(ing(), 1, "en")).toBe("200 g toor dal");
  });
});

describe("segmenterEtape", () => {
  const ingredients = new Map<string, IngredientDose>([
    ["toor-dal", ing()],
    ["sel", ing({ nom: "sel", quantite: 1, unite: "c_cafe", regle: "a_gouter" })],
  ]);

  it("remplace chaque marque par sa dose recalculée", () => {
    const segments = segmenterEtape(
      "Rincer {toor-dal} puis saler avec {sel}.",
      ingredients,
      2,
      "fr",
    );
    expect(segments).toEqual([
      { type: "texte", valeur: "Rincer " },
      { type: "dose", id: "toor-dal", valeur: "400 g de toor dal", aGouter: false },
      { type: "texte", valeur: " puis saler avec " },
      { type: "dose", id: "sel", valeur: "2 c. à café de sel", aGouter: true },
      { type: "texte", valeur: "." },
    ]);
    expect(etapeEnTexte(segments)).toBe(
      "Rincer 400 g de toor dal puis saler avec 2 c. à café de sel.",
    );
  });

  it("garde une étape sans dose et ignore une marque inconnue", () => {
    expect(segmenterEtape("Écraser au fouet.", ingredients, 1, "fr")).toEqual([
      { type: "texte", valeur: "Écraser au fouet." },
    ]);
    expect(etapeEnTexte(segmenterEtape("Ajouter {inconnu}", ingredients, 1, "fr"))).toBe(
      "Ajouter {inconnu}",
    );
  });
});

describe("couperGuet", () => {
  const sel = new Map<string, IngredientDose>([
    ["sel", ing({ nom: "sel", quantite: 1, unite: "c_cafe" })],
  ]);
  const couper = (texte: string, langue: "fr" | "en" = "fr") => {
    const segments = segmenterEtape(texte, sel, 1, langue);
    const guet = couperGuet(segments);
    return [etapeEnTexte(segments), guet];
  };

  it("met le repère à part et referme la phrase de l'action", () => {
    expect(couper("Mijoter, puis couvrir, jusqu’à ce que la sauce épaississe.")).toEqual([
      "Mijoter, puis couvrir.",
      "jusqu’à ce que la sauce épaississe",
    ]);
    expect(couper("Mixer, jusqu’à obtenir une purée lisse.")[1]).toBe(
      "jusqu’à obtenir une purée lisse",
    );
    expect(couper("Simmer, until the sauce thickens.", "en")).toEqual([
      "Simmer.",
      "until the sauce thickens",
    ]);
  });

  it("marche juste après une dose", () => {
    expect(couper("Ajouter {sel}, jusqu’à ce que ça embaume.")).toEqual([
      "Ajouter 1\u00a0c. à café de sel.",
      "jusqu’à ce que ça embaume",
    ]);
  });

  it("laisse la phrase entière quand un geste suit le repère, ou sans repère", () => {
    for (const texte of [
      "Rincer, jusqu’à ce que l’eau soit claire, puis égoutter.",
      "Rincer, jusqu’à ce que l’eau soit claire. Égoutter.",
      "Couper le feu.",
      "Saler avec {sel}",
    ]) {
      const [reste, guet] = couper(texte);
      expect(guet).toBeNull();
      expect(reste).toBe(texte.replace("{sel}", "1\u00a0c. à café de sel"));
    }
    expect(couperGuet([])).toBeNull();
  });
});

describe("quantiteExacte", () => {
  it("écrit l'unité en clair, sans arrondir : un relecteur doit voir le vrai chiffre", () => {
    expect(quantiteExacte(1, "c_soupe", "fr")).toBe("1 c. à soupe");
    expect(quantiteExacte(2.125, "c_cafe", "fr")).toBe("2,125 c. à café");
    expect(quantiteExacte(2, "pincee", "en")).toBe("2 pinches");
    expect(quantiteExacte(3, "piece", "fr")).toBe("3");
  });

  it("garde une unité inconnue telle quelle", () => {
    expect(quantiteExacte(1, "louche", "fr")).toBe("1 louche");
  });
});

describe("enToutesLettres", () => {
  it("dit l'unité en entier au lecteur d'écran", () => {
    expect(enToutesLettres("1\u00a0c. à soupe")).toBe("1\u00a0cuillère à soupe");
    expect(enToutesLettres("2\u00a0c. à café")).toBe("2\u00a0cuillères à café");
    expect(enToutesLettres("½\u00a0tsp")).toBe("½\u00a0teaspoon");
    expect(enToutesLettres("3\u00a0tbsp")).toBe("3\u00a0tablespoons");
    expect(enToutesLettres("200\u00a0g")).toBe("200\u00a0g");
  });
});
