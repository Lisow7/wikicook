import { describe, expect, it } from "vitest";
import { ajouterRecent, recentsValides, RECENTS_MAX } from "./recents";

describe("recherches récentes", () => {
  it("ajoute en tête, sans doublon ni saisie trop courte", () => {
    expect(ajouterRecent(["dal", "ghee"], " Ghee ")).toEqual(["Ghee", "dal"]);
    expect(ajouterRecent(["dal"], "a")).toEqual(["dal"]);
  });

  it(`n'en garde que ${RECENTS_MAX}`, () => {
    let liste: string[] = [];
    for (let i = 0; i < 10; i++) liste = ajouterRecent(liste, `mot ${i}`);
    expect(liste).toHaveLength(RECENTS_MAX);
    expect(liste[0]).toBe("mot 9");
  });

  it("ignore une valeur abîmée sur l'appareil", () => {
    expect(recentsValides("dal")).toEqual([]);
    expect(recentsValides(["dal", 3, "x", "a".repeat(101)])).toEqual(["dal"]);
  });
});
