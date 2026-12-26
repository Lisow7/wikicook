import { describe, expect, it } from "vitest";
import { CSP_PUBLIQUE, cspRelecture, estRelecture } from "./csp";

describe("CSP", () => {
  it("la relecture n'accepte aucun script en ligne sans son nonce", () => {
    const scripts = /script-src ([^;]+)/.exec(cspRelecture("abc", "var d=1"))?.[1] ?? "";
    expect(scripts).toContain("'nonce-abc'");
    expect(scripts).toContain("'strict-dynamic'");
    expect(scripts).toMatch(/'sha256-[A-Za-z0-9+/]{43}='/);
    expect(scripts).not.toContain("unsafe-inline");
  });

  it("toutes les pages gardent les mêmes barrières", () => {
    for (const csp of [CSP_PUBLIQUE, cspRelecture("abc", "x")]) {
      for (const regle of ["object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'"])
        expect(csp).toContain(regle);
    }
  });

  it("reconnaît la relecture et son bac à sable, dans les deux langues", () => {
    for (const oui of [
      "/fr/relecture",
      "/en/review",
      "/fr/relecture/essai",
      "/en/review/practice",
      "/fr/relecture/gestion",
      "/en/review/management",
    ])
      expect(estRelecture(oui)).toBe(true);
    for (const non of ["/fr", "/fr/recettes", "/fr/relecture-x", "/en/recipes"])
      expect(estRelecture(non)).toBe(false);
  });
});
