import { describe, expect, it } from "vitest";
import {
  boucler,
  jourDe,
  ordreDuJour,
  PLACES,
  premierePhrase,
  rangSurPlace,
  tailleSurPlace,
} from "./plateau";

describe("plateau tournant", () => {
  it("tourne sans fin dans les deux sens", () => {
    expect([-1, 0, 19, 20, 41].map((r) => boucler(r, 20))).toEqual([19, 0, 19, 0, 1]);
  });

  it("à chaque position, les 8 places portent 8 rangs qui se suivent autour du plat de devant", () => {
    for (const position of [-13, 0, 3, 27]) {
      const rangs = Array.from({ length: PLACES }, (_, p) => rangSurPlace(p, position)).sort(
        (a, b) => a - b,
      );
      expect(rangs).toContain(position);
      expect(rangs[PLACES - 1]! - rangs[0]!).toBe(PLACES - 1);
      expect(Math.max(...rangs.map((r) => Math.abs(r - position)))).toBeLessThanOrEqual(PLACES / 2);
    }
  });

  it("le plat de devant est le seul en grand", () => {
    expect(tailleSurPlace(4, 4)).toBe(1);
    expect(tailleSurPlace(5, 4)).toBeCloseTo(0.62);
    expect(tailleSurPlace(8, 4)).toBeCloseTo(0.62);
  });
});

describe("ordre du jour", () => {
  const plats = ["a1", "a2", "a3", "b1", "c1", "c2"].map((nom) => ({ nom, region: nom[0]! }));
  const noms = (jour: number) => ordreDuJour(plats, jour).map((p) => p.nom);

  it("alterne les régions et garde chaque plat une fois", () => {
    expect(noms(0)).toEqual(["a1", "b1", "c1", "a2", "c2", "a3"]);
    for (const jour of [0, 1, 5, 20_000]) expect([...noms(jour)].sort()).toEqual(noms(0).sort());
  });

  it("le même jour donne le même ordre, le lendemain un autre premier plat", () => {
    const jour = jourDe(new Date("2026-12-25T23:59:00Z"));
    expect(jourDe(new Date("2026-12-25T00:00:00Z"))).toBe(jour);
    expect(noms(jour)).toEqual(noms(jour));
    expect(noms(jour + 1)[0]).not.toBe(noms(jour)[0]);
  });

  it("sans plat, rien", () => {
    expect(ordreDuJour([], 3)).toEqual([]);
  });
});

it("le mot du jour garde la première phrase, sans couper un nombre", () => {
  expect(premierePhrase("Cuire 1.5 h, à feu doux. Puis servir.")).toBe("Cuire 1.5 h, à feu doux.");
  expect(premierePhrase("Sans point final")).toBe("Sans point final");
});
