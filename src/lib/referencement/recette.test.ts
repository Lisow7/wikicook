import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { dureeIso, recetteJsonLd, serialiserJsonLd } from "./recette";

const fiches = lireFiches(join(process.cwd(), "content", "seed"));
const dal = fiches.find((f) => f.slug === "dal-tadka");
const ADRESSE = "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka";

describe("dureeIso", () => {
  it("écrit les durées au format ISO 8601", () => {
    expect(dureeIso(0)).toBe("PT0M");
    expect(dureeIso(15)).toBe("PT15M");
    expect(dureeIso(60)).toBe("PT1H");
    expect(dureeIso(95)).toBe("PT1H35M");
  });
});

describe("recetteJsonLd (dal tadka)", () => {
  if (!dal) throw new Error("fiche dal tadka introuvable");
  const ld = recetteJsonLd(dal, ADRESSE, [`${ADRESSE}.png`], "WikiCook");

  it("contient les champs exigés et recommandés par Google", () => {
    expect(ld["@type"]).toBe("Recipe");
    expect(ld.name).toBe("Dal tadka");
    expect(ld.image).toHaveLength(1);
    expect(ld.prepTime).toBe("PT15M");
    expect(ld.cookTime).toBe("PT40M");
    expect(ld.totalTime).toBe("PT55M");
    expect(ld.recipeYield).toContain("4");
    expect(ld.recipeIngredient).toContain("200 g toor dal (pois d’Angole décortiqués)");
    expect(ld.recipeIngredient).toHaveLength(19);
  });

  it("donne des étapes en texte, doses comprises, groupées par temps", () => {
    expect(ld.recipeInstructions.map((s) => s.name)).toEqual([
      "Les lentilles",
      "Le masala",
      "Le tadka",
    ]);
    const premiere = ld.recipeInstructions[0]?.itemListElement[0];
    expect(premiere?.text).toMatch(/^Rincer 200 g de toor dal à l’eau froide/);
    expect(premiere?.text).not.toContain("{");
    // La note suit l'étape : elle peut porter un geste.
    expect(ld.recipeInstructions[0]?.itemListElement[1]?.text).toMatch(
      /cuillère\. \(en casserole · 8\s?min en autocuiseur\)$/,
    );
    const derniere = ld.recipeInstructions.at(-1)?.itemListElement.at(-1);
    expect(derniere?.url).toBe(`${ADRESSE}#etape-12`);
  });

  it("n'invente aucune note tant qu'il n'y a pas d'avis", () => {
    expect(ld).not.toHaveProperty("aggregateRating");
  });
});

describe("serialiserJsonLd", () => {
  it("empêche un texte de fermer la balise script", () => {
    const sortie = serialiserJsonLd({ name: "</script><script>alert(1)</script> & co\u2028" });
    expect(sortie).not.toMatch(/[<>&\u2028]/);
    expect(JSON.parse(sortie)).toEqual({ name: "</script><script>alert(1)</script> & co\u2028" });
  });
});
