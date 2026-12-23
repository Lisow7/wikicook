import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { lireLexique } from "@/lib/contenu/lireLexique";
import { entreeDe } from "@/lib/contenu/schema";
import { CHOIX, choixDe, combien, compterParChoix, lireChoix } from "./choix";
import { bilanEtiquettes } from "./etiquettes";

describe("choixDe", () => {
  it("30 min max compte la préparation et la cuisson, 30 compris", () => {
    expect(choixDe({ minutes: 30, prix: 2, regime: null })).toEqual(["rapide"]);
    expect(choixDe({ minutes: 31, prix: 2, regime: null })).toEqual([]);
  });

  it("une recette végane est aussi végétarienne, pas l'inverse", () => {
    expect(choixDe({ minutes: 60, prix: 3, regime: "vegan" })).toEqual(["vegetarien", "vegan"]);
    expect(choixDe({ minutes: 60, prix: 3, regime: "vegetarien" })).toEqual(["vegetarien"]);
  });

  it("petit prix : seulement « bon marché »", () => {
    expect(choixDe({ minutes: 60, prix: 1, regime: null })).toEqual(["prix"]);
  });
});

it("lireChoix garde les choix connus, dans l'ordre des étiquettes", () => {
  expect(lireChoix("vegan inconnu rapide")).toEqual(["rapide", "vegan"]);
  expect(lireChoix("")).toEqual([]);
});

describe("combien", () => {
  const comptes = compterParChoix([["rapide", "prix"], ["rapide"], ["prix"], [], ["rapide"]]);

  it("les choix s'additionnent : la recette répond à tous", () => {
    expect(combien(comptes, [])).toBe(5);
    expect(combien(comptes, ["rapide"])).toBe(3);
    expect(combien(comptes, ["rapide", "prix"])).toBe(1);
    expect(combien(comptes, ["rapide", "vegan"])).toBe(0);
  });

  it("avec les vraies fiches, chaque étiquette mène à des recettes", () => {
    const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));
    const fiches = lireFiches(join(process.cwd(), "content", "seed"));
    const vrais = compterParChoix(
      fiches.map((f) =>
        choixDe({
          minutes: f.preparation_min + f.cuisson_min,
          prix: f.prix,
          regime: bilanEtiquettes(
            f.ingredients.flatMap((g) => g.liste.map((i) => ({ id: i.id, entree: entreeDe(i) }))),
            (slug) => entrees.find((e) => e.slug === slug),
            ALLERGENES,
          ).regime,
        }),
      ),
    );
    expect(combien(vrais, [])).toBe(fiches.length);
    for (const c of CHOIX) expect(combien(vrais, [c])).toBeGreaterThan(0);
  });
});
