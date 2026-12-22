import { describe, expect, it } from "vitest";
import { recetteValide } from "./cuisine";

const T0 = 1_800_000_000_000;
const bonne = {
  fiche: "asie-du-sud/dal-tadka",
  titre: "Dal tadka",
  adresse: "/fr/cuisiner/asie-du-sud/dal-tadka",
  ecran: 6,
  total: 12,
  personnes: 4,
  coches: ["6:tomates"],
  minuteurs: [],
  majLe: T0,
};

describe("recetteValide", () => {
  it("relit une recette en cours bien formée", () => {
    expect(recetteValide(bonne, T0 + 1000)).toEqual(bonne);
  });

  it("écarte une donnée abîmée, ancienne ou qui mènerait hors du site", () => {
    for (const abimee of [
      null,
      "x",
      { ...bonne, adresse: "https://exemple.com/piege" },
      { ...bonne, adresse: "//exemple.com" },
      { ...bonne, ecran: -1 },
      { ...bonne, ecran: 14 },
      { ...bonne, total: 0 },
      { ...bonne, personnes: 0 },
      { ...bonne, titre: "" },
      { ...bonne, majLe: "hier" },
    ]) {
      expect(recetteValide(abimee, T0)).toBeNull();
    }
    expect(recetteValide(bonne, T0 + 3 * 24 * 3600 * 1000)).toBeNull();
  });

  it("nettoie les coches", () => {
    const r = recetteValide({ ...bonne, coches: ["1:eau", 3, "x".repeat(81)] }, T0);
    expect(r?.coches).toEqual(["1:eau"]);
    expect(recetteValide({ ...bonne, coches: "x" }, T0)?.coches).toEqual([]);
  });
});
