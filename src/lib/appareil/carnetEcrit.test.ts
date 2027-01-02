import { beforeEach, describe, expect, it, vi } from "vitest";

// Écrire le carnet quand l'appareil répond mal : ce qui est gardé ne doit jamais être remplacé par du vide.
let garde: unknown = null;
let pannes = 0;
vi.mock("./stockage", () => ({
  lire: () => Promise.resolve(pannes > 0 ? null : structuredClone(garde)),
  ecrire: (_cle: string, v: unknown) => {
    garde = structuredClone(v);
    return Promise.resolve(true);
  },
  changer: (_cle: string, transformer: (v: unknown) => unknown) => {
    if (pannes > 0) {
      pannes -= 1;
      return Promise.reject(new Error("connexion perdue"));
    }
    garde = structuredClone(transformer(structuredClone(garde)));
    return Promise.resolve(structuredClone(garde));
  },
}));

const { lireCarnet, modifier, poser } = await import("./carnet");

const favori = (slug: string) =>
  modifier((c, m) =>
    poser(c, "favori", `europe/${slug}`, { titre: slug, region: "europe", slug, ajouteLe: m }, m),
  );
const cles = (v: unknown) => Object.keys(v as object).sort();

describe("modifier le carnet quand l'appareil ne répond pas", () => {
  beforeEach(async () => {
    garde = {};
    pannes = 0;
    await favori("crepes");
  });

  it("réessaie une fois, puis garde l'ancien et le nouveau", async () => {
    pannes = 1;
    await favori("gaspacho");
    expect(cles(garde)).toEqual(["favori:europe/crepes", "favori:europe/gaspacho"]);
  });

  it("si rien ne marche, n'écrit rien par-dessus, et la page garde tout à l'écran", async () => {
    pannes = 2;
    expect(cles(await favori("gaspacho"))).toEqual([
      "favori:europe/crepes",
      "favori:europe/gaspacho",
    ]);
    expect(cles(garde)).toEqual(["favori:europe/crepes"]);
    expect(cles(await lireCarnet())).toEqual(["favori:europe/crepes"]);
  });
});
