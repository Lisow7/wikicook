import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireLexique } from "../contenu/lireLexique.ts";
import { avecArticle } from "./article.ts";

describe("avecArticle", () => {
  it.each([
    ["Ail", "l’ail"],
    ["Œuf", "l’œuf"],
    ["Huile d’olive", "l’huile d’olive"],
    ["Haricots rouges", "les haricots rouges"],
    ["Pâte d’arachide", "la pâte d’arachide"],
    ["Pois chiche", "le pois chiche"],
    ["Anchois", "l’anchois"],
    ["Asa-fœtida", "l’asa-fœtida"],
  ])("%s → %s", (nom, attendu) => {
    expect(avecArticle(nom, "fr")).toBe(attendu);
  });

  it("garde le nom seul dans une autre langue", () => {
    expect(avecArticle("Garlic", "en")).toBe("garlic");
  });

  // Un nouvel ingrédient change cette liste : relire son article avant de l'accepter.
  it("donne le bon article à chaque ingrédient remplaçable du lexique", () => {
    const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));
    const noms = entrees.filter((e) => e.remplacer.length).map((e) => avecArticle(e.nom, "fr"));
    expect(noms.sort()).toMatchInlineSnapshot(`
      [
        "la ciboule",
        "la coriandre en poudre",
        "la coriandre fraîche",
        "la crème",
        "la feuille de combava",
        "la menthe",
        "la noix de muscade",
        "la patate douce",
        "la pâte de crevettes",
        "la pâte de curry vert",
        "la pâte d’arachide",
        "la sauce poisson",
        "la sauce soja",
        "la tomate",
        "le basilic",
        "le basilic thaï",
        "le beurre",
        "le bouillon",
        "le boulgour",
        "le bouquet garni",
        "le bœuf haché",
        "le citron",
        "le concentré de tomate",
        "le curry en poudre",
        "le dashi",
        "le fenugrec",
        "le ghee",
        "le gingembre frais",
        "le gruyère",
        "le kecap manis",
        "le lait",
        "le lait de coco",
        "le laurier",
        "le mirin",
        "le pain",
        "le piment antillais",
        "le piment du Cachemire",
        "le piment en poudre pour chili",
        "le piment rouge séché",
        "le piment vert",
        "le pois chiche",
        "le poulet",
        "le sambal oelek",
        "le tahini",
        "le thym",
        "le toor dal",
        "les câpres",
        "les haricots rouges",
        "les lentilles brunes",
        "les lentilles corail",
        "les spaghettis",
        "l’ail",
        "l’anchois",
        "l’asa-fœtida",
        "l’huile d’olive",
        "l’olive noire",
        "l’origan",
        "l’échalote",
      ]
    `);
  });
});
