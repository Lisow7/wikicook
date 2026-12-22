import { describe, expect, it } from "vitest";
import { alternatesOriginale, alternatesTraduites, lignesTraduites } from "./adresses";

const region = (l: "fr" | "en") => ({
  pathname: "/recettes/[region]" as const,
  params: { region: l === "fr" ? "asie-du-sud" : "south-asia" },
});

describe("adresses et hreflang", () => {
  it("annonce chaque langue avec son propre slug, et le français par défaut", () => {
    expect(alternatesTraduites(region, "en")).toEqual({
      canonical: "https://wikicook.fr/en/recipes/south-asia",
      languages: {
        fr: "https://wikicook.fr/fr/recettes/asie-du-sud",
        en: "https://wikicook.fr/en/recipes/south-asia",
        "x-default": "https://wikicook.fr/fr/recettes/asie-du-sud",
      },
    });
  });

  it("un contenu en une seule langue renvoie toujours vers l'original", () => {
    const fiche = (l: "fr" | "en") => ({
      pathname: "/recettes/[region]/[slug]" as const,
      params: { region: l === "fr" ? "asie-du-sud" : "south-asia", slug: "dal-tadka" },
    });
    expect(alternatesOriginale(fiche, "fr")).toEqual({
      canonical: "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka",
      languages: { fr: "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka" },
    });
  });

  it("le plan du site donne une ligne par langue", () => {
    const lignes = lignesTraduites("/lexique");
    expect(lignes.map((l) => l.url)).toEqual([
      "https://wikicook.fr/fr/lexique",
      "https://wikicook.fr/en/glossary",
    ]);
  });
});
