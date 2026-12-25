import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "../contenu/lire";
import { paysDe } from "./pays";

describe("les pays d'une recette", () => {
  it("garde les pays, pas les régions ni les villes", () => {
    expect(paysDe(["Inde", "Pendjab"], "fr")).toEqual(["Inde"]);
    expect(paysDe(["Mali", "Sénégal", "Afrique de l’Ouest"], "fr")).toEqual(["Mali", "Sénégal"]);
    expect(paysDe(["Maghreb"], "fr")).toEqual([]);
    expect(paysDe(["United States", "Texas"], "en")).toEqual(["United States"]);
  });

  it("reconnaît les autres façons d'écrire un pays", () => {
    const noms = ["Viêt Nam", "Vietnam", "Côte d'Ivoire", "Côte d’Ivoire", "Écosse", "Palestine"];
    expect(paysDe(noms, "fr")).toEqual(noms);
    expect(paysDe(["Turkey", "Türkiye", "UK"], "en")).toEqual(["Turkey", "Türkiye", "UK"]);
  });

  // Sinon la recette n'apparaîtrait dans aucun filtre de pays : ajouter le nom à AUTRES_NOMS.
  it("trouve au moins un pays dans chaque fiche du dépôt", () => {
    const sans = lireFiches(join(process.cwd(), "content", "seed")).filter(
      (f) => !paysDe(f.origine, f.langue).length,
    );
    expect(sans.map((f) => `${f.slug} : ${f.origine.join(", ")}`)).toEqual([]);
  });
});
