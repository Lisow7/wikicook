import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { estGenre, nettoyer, LONGUEUR_MAX } = await import("./recherche");

describe("saisie de recherche", () => {
  it("nettoie espaces et caractères de contrôle, et coupe à 100 caractères", () => {
    expect(nettoyer("  asa\u0000  foetida\n")).toBe("asa foetida");
    expect(nettoyer("x".repeat(500))).toHaveLength(LONGUEUR_MAX);
    expect(nettoyer(null)).toBe("");
    expect(nettoyer(["dal"])).toBe("");
  });

  it("n'accepte que les types connus", () => {
    expect(estGenre("recette")).toBe(true);
    expect(estGenre("users")).toBe(false);
    expect(estGenre(undefined)).toBe(false);
  });
});

describe("adresse de la base", () => {
  it("tolère « /rest/v1 » et une barre finale", async () => {
    const appels: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      appels.push(u);
      return new Response("[]", { status: 200 });
    });
    vi.stubEnv("SUPABASE_URL", " https://exemple.supabase.co/rest/v1/ ");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    const { rechercher } = await import("./recherche");
    await rechercher("cumin");
    expect(appels).toEqual(["https://exemple.supabase.co/rest/v1/rpc/rechercher"]);
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
});
