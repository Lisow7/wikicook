import { describe, expect, it } from "vitest";
import { comparerTextes, difference, motsRemplaces, valeurLisible } from "./differences";

const marques = (m: { genre: string; texte: string }[]) =>
  m.map((x) => (x.genre === "=" ? x.texte : `[${x.texte}]`)).join("");

describe("montrer un changement", () => {
  it("écrit une étape avec sa durée, et un ingrédient avec sa dose exacte", () => {
    expect(
      valeurLisible({ texte: "Rincer {toor-dal}.", duree_min: 5, note: "à froid" }, "fr"),
    ).toBe("Rincer toor dal. (5\u00a0min) à froid");
    expect(
      valeurLisible(
        { id: "x", nom: "ghee", quantite: 2.125, unite: "c_soupe", detail: "fondu" },
        "fr",
      ),
    ).toBe("2,125 c. à soupe ghee, fondu");
    expect(valeurLisible({ titre: "Cuire", duree_min: 40 }, "fr")).toBe("Cuire (40\u00a0min)");
    expect(valeurLisible(["Inde", "Pakistan"], "fr")).toBe("Inde, Pakistan");
    expect(valeurLisible({ probleme: "Trop sec", solution: "De l’eau" }, "fr")).toBe(
      "Trop sec · De l’eau",
    );
    expect(valeurLisible(null, "fr")).toBe("");
  });

  it("marque seulement les mots qui diffèrent", () => {
    const d = comparerTextes("bouillon de volaille", "bouillon de légumes");
    expect(marques(d.avant)).toBe("bouillon de [volaille]");
    expect(marques(d.apres)).toBe("bouillon de [légumes]");
  });

  it("voit une durée changée seule dans une étape", () => {
    const d = difference(
      {
        cle: "etape:1:1",
        genre: "etape",
        avant: { texte: "Mijoter.", duree_min: 12 },
        apres: { texte: "Mijoter.", duree_min: 5 },
      },
      "fr",
    );
    expect(marques(d.avant)).toBe("Mijoter. [(12]\u00a0min)");
    expect(marques(d.apres)).toBe("Mijoter. [(5]\u00a0min)");
  });

  it("nomme le champ quand les deux côtés se lisent pareil", () => {
    const i = { id: "sel", nom: "sel", quantite: 1, unite: "c_cafe" };
    const d = difference(
      { cle: "ingredient:sel", genre: "ingredient", avant: i, apres: { ...i, facultatif: true } },
      "fr",
    );
    expect(marques(d.apres)).toContain("facultatif");
    expect(marques(d.apres)).toContain("[true]");
  });

  it("laisse vide le côté qui n'existe pas", () => {
    const d = difference(
      { cle: "autre:conseils", genre: "autre", avant: undefined, apres: ["Bien rincer"] },
      "fr",
    );
    expect(d.avant).toEqual([]);
    expect(marques(d.apres)).toBe("Bien rincer");
  });

  it("traduit le niveau et écrit les minutes", () => {
    const n = difference(
      { cle: "info:niveau", genre: "info", avant: "facile", apres: "moyen" },
      "fr",
      (_, v) => v.toUpperCase(),
    );
    expect(marques(n.apres)).toBe("[MOYEN]");
    const c = difference({ cle: "info:cuisson_min", genre: "info", avant: 40, apres: 25 }, "fr");
    expect(marques(c.apres)).toBe("[25]\u00a0min");
  });

  it("résume les mots remplacés, sauf s'ils sont trop longs", () => {
    expect(motsRemplaces(comparerTextes("la pate repose", "la pâte repose"))).toEqual({
      de: "pate",
      vers: "pâte",
    });
    expect(motsRemplaces(comparerTextes("a", "a b"))).toBeNull();
    expect(motsRemplaces(comparerTextes("x".repeat(50), "y".repeat(50)))).toBeNull();
  });
});
