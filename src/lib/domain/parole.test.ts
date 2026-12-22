import { describe, expect, it } from "vitest";
import { segmenterEtape, type IngredientDose } from "./doses";
import { doseParlee, etapeParlee } from "./parole";

const ing = (o: Partial<IngredientDose> = {}): IngredientDose => ({
  nom: "toor dal",
  quantite: 200,
  unite: "g",
  regle: "cuisine",
  ...o,
});

describe("doseParlee (français)", () => {
  it("écrit les unités en toutes lettres", () => {
    expect(doseParlee(ing(), 1, "fr")).toBe("200 grammes de toor dal");
    expect(doseParlee(ing({ nom: "eau", quantite: 750, unite: "ml" }), 1, "fr")).toBe(
      "750 millilitres d’eau",
    );
    expect(doseParlee(ing({ nom: "sel", quantite: 1, unite: "c_cafe" }), 1, "fr")).toBe(
      "une cuillère à café de sel",
    );
    expect(doseParlee(ing({ nom: "ghee", quantite: 2, unite: "c_soupe" }), 1, "fr")).toBe(
      "2 cuillères à soupe de ghee",
    );
    expect(doseParlee(ing({ nom: "asa-fœtida", quantite: 1, unite: "pincee" }), 2, "fr")).toBe(
      "2 pincées d’asa-fœtida",
    );
  });

  it("lit les fractions comme on les dit", () => {
    const curcuma = ing({ nom: "curcuma", quantite: 0.5, unite: "c_cafe" });
    expect(doseParlee(curcuma, 1, "fr")).toBe("une demi-cuillère à café de curcuma");
    expect(doseParlee(curcuma, 1.5, "fr")).toBe("trois quarts de cuillère à café de curcuma");
    expect(doseParlee(curcuma, 0.5, "fr")).toBe("un quart de cuillère à café de curcuma");
    expect(doseParlee(curcuma, 3, "fr")).toBe("une cuillère et demie à café de curcuma");
    expect(doseParlee(curcuma, 4.5, "fr")).toBe("2 cuillères et quart à café de curcuma");
    expect(doseParlee(curcuma, 3.5, "fr")).toBe("une cuillère et trois quarts à café de curcuma");
  });

  it("accorde les pièces et garde les nombres qui ne sont pas des quarts", () => {
    const tomate = ing({ nom: "tomate", pluriel: "tomates", quantite: 2, unite: "piece" });
    expect(doseParlee(tomate, 1, "fr")).toBe("2 tomates");
    expect(doseParlee(tomate, 0.25, "fr")).toBe("une moitié de tomate");
    expect(doseParlee(tomate, 0.75, "fr")).toBe("1 tomate et une moitié");
    expect(doseParlee(ing({ nom: "oignon", quantite: 1, unite: "piece" }), 0.5, "fr")).toBe(
      "une moitié d’oignon",
    );
    expect(doseParlee(ing({ quantite: 1, unite: "kg", regle: "exact" }), 0.3, "fr")).toBe(
      "0,3 kilo de toor dal",
    );
    expect(doseParlee(ing({ nom: "huile", elision: false }), 1, "fr")).toBe("200 grammes de huile");
  });
});

describe("doseParlee (anglais)", () => {
  it("écrit les unités et les fractions en anglais", () => {
    expect(doseParlee(ing(), 1, "en")).toBe("200 grams of toor dal");
    const sel = ing({ nom: "salt", quantite: 0.5, unite: "c_cafe" });
    expect(doseParlee(sel, 1, "en")).toBe("half a teaspoon of salt");
    expect(doseParlee(sel, 0.5, "en")).toBe("a quarter teaspoon of salt");
    expect(doseParlee(sel, 3, "en")).toBe("1 and a half teaspoons of salt");
    expect(doseParlee(sel, 2, "en")).toBe("1 teaspoon of salt");
    expect(doseParlee(ing({ quantite: 1, unite: "kg", regle: "exact" }), 0.3, "en")).toBe(
      "0.3 kilos of toor dal",
    );
    const oeuf = ing({ nom: "egg", pluriel: "eggs", quantite: 2, unite: "piece" });
    expect(doseParlee(oeuf, 1, "en")).toBe("2 eggs");
    expect(doseParlee(oeuf, 0.5, "en")).toBe("1 egg");
  });
});

describe("etapeParlee", () => {
  it("remplace les doses de l'étape et adoucit les signes", () => {
    const parId = new Map([
      ["eau", ing({ nom: "eau", quantite: 750, unite: "ml" })],
      ["curcuma", ing({ nom: "curcuma", quantite: 0.5, unite: "c_cafe" })],
    ]);
    const segments = segmenterEtape("Cuire avec {eau} et {curcuma} · à couvert.", parId, 1, "fr");
    expect(etapeParlee(segments, parId, 1, "fr")).toBe(
      "Cuire avec 750 millilitres d’eau et une demi-cuillère à café de curcuma, à couvert.",
    );
    expect(
      etapeParlee([{ type: "dose", id: "inconnu", valeur: "1 g", aGouter: false }], parId, 1, "fr"),
    ).toBe("1 g");
  });
});
