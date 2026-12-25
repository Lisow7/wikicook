import { describe, expect, it } from "vitest";
import { fautes } from "./verifier-typo.mts";

describe("vérification typographique", () => {
  it("accepte un texte conforme", () => {
    expect(fautes({ a: "Qu’est-ce qu’on cuisine ?" })).toEqual([]);
  });

  it("signale l'apostrophe droite et l'espace manquante", () => {
    expect(fautes({ a: { b: "Qu'est-ce ?" } })).toEqual([
      "a.b : apostrophe droite ' → ’",
      "a.b : espace insécable manquante avant ? ! : ;",
    ]);
  });

  it("signale un guillemet qui peut se retrouver seul au bout d'une ligne", () => {
    expect(fautes({ a: "« ancien membre »" })).toEqual(["a : espace insécable manquante dans « »"]);
    expect(fautes({ a: "«\u00a0ancien membre\u00a0»" })).toEqual([]);
  });
});
