import { afterEach, describe, expect, it, vi } from "vitest";
import { choisirRaccourcis, CLE_RACCOURCIS, raccourcisActifs } from "./raccourcis";

function fauxStockage() {
  const m = new Map<string, string>();
  return {
    getItem: (c: string) => m.get(c) ?? null,
    setItem: (c: string, v: string) => void m.set(c, v),
    removeItem: (c: string) => void m.delete(c),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("raccourcis clavier", () => {
  it("sont actifs par défaut, et se coupent sur l'appareil", () => {
    const stockage = fauxStockage();
    vi.stubGlobal("localStorage", stockage);
    expect(raccourcisActifs()).toBe(true);
    choisirRaccourcis(false);
    expect(raccourcisActifs()).toBe(false);
    choisirRaccourcis(true);
    expect(raccourcisActifs()).toBe(true);
    expect(stockage.getItem(CLE_RACCOURCIS)).toBeNull();
  });

  it("restent actifs si le stockage est refusé", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("refusé");
      },
      setItem: () => {
        throw new Error("refusé");
      },
    });
    expect(() => choisirRaccourcis(false)).not.toThrow();
    expect(raccourcisActifs()).toBe(true);
  });
});
