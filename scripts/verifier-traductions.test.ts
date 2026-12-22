import { describe, expect, it } from "vitest";
import { cles, comparer } from "./verifier-traductions.mts";

describe("vérification des traductions", () => {
  it("aplatit les clés imbriquées", () => {
    expect(cles({ A: { b: "x", c: { d: "y" } } })).toEqual(["A.b", "A.c.d"]);
  });

  it("signale les clés manquantes des deux côtés", () => {
    expect(comparer({ a: "1", b: "2" }, { a: "1", c: "3" })).toEqual({
      absentesDeB: ["b"],
      absentesDeA: ["c"],
    });
  });
});
