import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { lireLexique } from "@/lib/contenu/lireLexique";
import { entreeDe } from "@/lib/contenu/schema";
import { CHOIX, choixDe, combien, compterParChoix, dureesDe, lireChoix } from "./choix";
import { bilanEtiquettes } from "./etiquettes";

describe("dureesDe", () => {
  it("compte l'attente à part : un tiramisu se monte en 30 min, mais attend au frais", () => {
    const tiramisu = { preparation_min: 30, cuisson_min: 0, temps: [{ duree_min: 270 }] };
    expect(dureesDe(tiramisu)).toEqual({ minutes: 30, attente: 240 });
    expect(choixDe({ ...dureesDe(tiramisu), prix: 2, regime: null })).toEqual([]);
  });

  it("n'invente pas d'attente quand deux gestes se font en même temps", () => {
    const poelee = {
      preparation_min: 10,
      cuisson_min: 15,
      temps: [{ duree_min: 8 }, { duree_min: 12 }],
    };
    expect(dureesDe(poelee)).toEqual({ minutes: 25, attente: 0 });
  });
});

describe("choixDe", () => {
  it("30 min max compte la préparation et la cuisson, 30 compris", () => {
    expect(choixDe({ minutes: 30, attente: 0, prix: 2, regime: null })).toEqual(["rapide"]);
    expect(choixDe({ minutes: 31, attente: 0, prix: 2, regime: null })).toEqual([]);
  });

  it("une recette végane est aussi végétarienne, pas l'inverse", () => {
    expect(choixDe({ minutes: 60, attente: 0, prix: 3, regime: "vegan" })).toEqual([
      "vegetarien",
      "vegan",
    ]);
    expect(choixDe({ minutes: 60, attente: 0, prix: 3, regime: "vegetarien" })).toEqual([
      "vegetarien",
    ]);
  });

  it("petit prix : seulement « bon marché »", () => {
    expect(choixDe({ minutes: 60, attente: 0, prix: 1, regime: null })).toEqual(["prix"]);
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
          ...dureesDe(f),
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
