import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "../contenu/lire";
import { lireLexique } from "../contenu/lireLexique";
import { enviesDe, PIMENTS, raisonDe, TYPES_SURPRISE } from "./envies";
import { ENVIES } from "./surprise";

const fiches = lireFiches(join(process.cwd(), "content", "seed"));
const fiche = (slug: string) => fiches.find((f) => f.slug === slug)!;
const envies = (slug: string) => enviesDe(fiche(slug));

describe("les envies", () => {
  it("se lisent dans la recette", () => {
    expect(envies("guacamole")).toEqual(["vite", "frais", "releve"]);
    expect(envies("mafe")).toEqual(["mijote", "releve"]);
    expect(envies("oyakodon")).toEqual(["vite"]);
    // Prêt en 30 min, mais après 4 h au frais.
    expect(envies("tiramisu")).toEqual(["frais"]);
    // Au four, rien ne mijote.
    expect(envies("quiche-lorraine")).toEqual([]);
    expect(envies("hachis-parmentier")).toEqual([]);
  });

  it("ne disent pas relevé pour une pincée ou un piment facultatif", () => {
    expect(envies("chakchouka")).not.toContain("releve");
    expect(envies("macaroni-and-cheese")).not.toContain("releve");
  });

  it("ont chacune de quoi surprendre", () => {
    const tirables = fiches.filter((f) => TYPES_SURPRISE.includes(f.type)).map(enviesDe);
    for (const e of ENVIES)
      expect(tirables.filter((x) => x.includes(e)).length, e).toBeGreaterThanOrEqual(8);
  });

  it("connaissent les piments sous leur nom du lexique", () => {
    const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));
    const slugs = entrees.map((e) => e.slug);
    expect(PIMENTS.filter((p) => !slugs.includes(p))).toEqual([]);
  });
});

describe("la raison de le faire", () => {
  const cle = (slug: string) => raisonDe(fiche(slug), envies(slug)).cle;

  it("dit vrai sur le temps", () => {
    expect(cle("houmous")).toBe("sansCuire");
    expect(cle("tiramisu")).toBe("sansCuireAttente");
    expect(cle("poulet-yassa")).toBe("attente");
    expect(cle("oyakodon")).toBe("vite");
    expect(cle("mafe")).toBe("mijote");
    expect(cle("dal-tadka")).toBe("courte");
    expect(cle("tartiflette")).toBe("enTout");
  });
});
