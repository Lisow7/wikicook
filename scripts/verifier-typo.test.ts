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
});
