import { describe, expect, it } from "vitest";
import { textes, unitesSeparees } from "./verifier-contenu.mts";

describe("vérification du contenu", () => {
  it("ne garde que les textes d'une fiche", () => {
    expect(
      textes({ titre: "Dal", portions: 4, liste: [{ nom: "eau", facultatif: false }] }),
    ).toEqual({
      titre: "Dal",
      liste: { 0: { nom: "eau" } },
    });
  });

  it("repère un nombre séparé de son unité par une espace ordinaire", () => {
    expect(unitesSeparees({ note: "8 min en autocuiseur" })).toHaveLength(1);
    expect(unitesSeparees({ note: "8 min en autocuiseur" })).toEqual([]);
    expect(unitesSeparees({ a: { b: "2 gousses" } })).toEqual([]);
    expect(unitesSeparees({ note: "2 clémentines" })).toEqual([]);
  });
});
