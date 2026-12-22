import { describe, expect, it } from "vitest";
import { personnesValides } from "./table";

describe("personnesValides", () => {
  it("accepte un entier de 1 à 24", () => {
    expect(personnesValides(1)).toBe(1);
    expect(personnesValides(24)).toBe(24);
  });

  it("refuse le reste (donnée abîmée ou modifiée sur l'appareil)", () => {
    for (const v of [0, 25, 2.5, "4", null, undefined, Number.NaN]) {
      expect(personnesValides(v)).toBeNull();
    }
  });
});
