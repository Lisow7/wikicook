import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { normaliser } from "../domain/normaliser";
import { lireFiches } from "./lire";
import { incoherencesEntree, incoherencesLexique, schemaEntree } from "./lexique";
import { autresLangues, lireLexique, nomsDeRecherche } from "./lireLexique";
import { documents, ingredientsDeFiche, ingredientsSansEntree } from "./indexRecherche";

const entree = (champs: Record<string, unknown>) =>
  schemaEntree.parse({
    slug: "mot",
    langue: "fr",
    categorie: "vocabulaire-et-gestes",
    statut: "brouillon",
    nom: "Mot",
    definition: "Une définition.",
    ...champs,
  });

const { entrees, wikidata } = lireLexique(join(process.cwd(), "content", "lexique"));
const fiches = lireFiches(join(process.cwd(), "content", "seed"));

describe("normaliser (même résultat que public.normaliser en base)", () => {
  it("retire accents, ligatures et ponctuation", () => {
    expect(normaliser("Asa-Fœtida, l’ÉTÉ !")).toBe("asa foetida l ete");
    expect(normaliser("  Smørrebrød  ")).toBe("smorrebrod");
    expect(normaliser("Straße")).toBe("strasse");
    expect(normaliser("…")).toBe("");
  });
});

describe("règles d'une entrée", () => {
  it("réserve allergènes, remplacements et placard aux ingrédients", () => {
    const e = entree({
      allergenes: { contient: ["lait"] },
      placard: true,
      remplacer: [{ par: [], omettre: true, texte: "Rien", effet: "Moins rond." }],
    });
    expect(incoherencesEntree(e)).toHaveLength(3);
  });

  it("demande végétarien et végan pour un ingrédient, et les garde cohérents", () => {
    expect(incoherencesEntree(entree({ categorie: "ingredients" }))).toHaveLength(1);
    const lait = entree({
      categorie: "ingredients",
      vegetarien: false,
      vegan: true,
      allergenes: { contient: ["lait"] },
    });
    expect(incoherencesEntree(lait)).toEqual([
      "végan mais pas végétarien",
      "végan mais contient du lait",
    ]);
  });

  it("refuse les renvois vers soi-même et « omettre » avec un remplaçant", () => {
    const e = entree({
      slug: "ail",
      categorie: "fruits-et-legumes",
      vegetarien: true,
      vegan: true,
      voir_aussi: ["ail"],
      remplacer: [{ par: ["ail"], omettre: true, texte: "Ail", effet: "Rien." }],
    });
    expect(incoherencesEntree(e)).toHaveLength(3);
  });

  it("vérifie adresses uniques et renvois entre entrées", () => {
    const a = entree({ slug: "plats", voir_aussi: ["inconnu"] });
    const b = entree({
      slug: "b",
      categorie: "ingredients",
      vegetarien: true,
      vegan: true,
      remplacer: [{ par: ["plats", "absent"], omettre: false, texte: "X", effet: "Y." }],
    });
    expect(incoherencesLexique([a, b])).toEqual([
      "adresse « plats » en double (ou nom de catégorie)",
      "plats : voir aussi « inconnu » introuvable",
      "b : « plats » n’est pas un ingrédient",
      "b : remplacement par « absent » introuvable",
    ]);
  });
});

describe("lexique du dépôt", () => {
  it("se lit sans erreur et chaque ingrédient de fiche a son entrée", () => {
    expect(entrees.length).toBeGreaterThanOrEqual(30);
    expect(ingredientsSansEntree(fiches, entrees)).toEqual([]);
  });

  it("cherche aussi par les noms de Wikidata (cilantro → coriandre)", () => {
    const coriandre = entrees.find((e) => e.slug === "coriandre");
    if (!coriandre) throw new Error("coriandre absente");
    const noms = nomsDeRecherche(coriandre, wikidata).map(normaliser);
    expect(noms).toContain("cilantro");
    expect(new Set(noms).size).toBe(noms.length);
    expect(autresLangues(coriandre, wikidata).length).toBeGreaterThan(3);
  });

  it("compte une fois l'ail du masala et du tadka", () => {
    const dal = fiches.find((f) => f.slug === "dal-tadka");
    if (!dal) throw new Error("fiche dal tadka introuvable");
    const liste = ingredientsDeFiche(dal);
    expect(liste.filter((i) => i.entree === "ail")).toHaveLength(1);
    expect(liste.find((i) => i.entree === "piment-rouge-seche")?.aGouter).toBe(true);
  });

  it("indexe recettes, ingrédients, mots, remplacements et les 8 régions", () => {
    const docs = documents(fiches, entrees, wikidata);
    const genres = new Set(docs.map((d) => d.genre));
    expect([...genres].sort()).toEqual(["ingredient", "mot", "recette", "region", "remplacement"]);
    expect(docs.filter((d) => d.genre === "region")).toHaveLength(8);
    const dal = docs.find((d) => d.genre === "recette" && d.slug === "dal-tadka");
    expect(dal?.termes).toContain("lentilles");
    expect(new Set(docs.map((d) => `${d.genre}/${d.slug}`)).size).toBe(docs.length);
  });
});
