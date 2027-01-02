import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "../../src/lib/contenu/lire";
import { lireLexique } from "../../src/lib/contenu/lireLexique";
import { empreinte, litteral, sqlImport } from "./importer-sql.mts";

const fiches = lireFiches(join(process.cwd(), "content", "seed"));
const { entrees, wikidata: copie } = lireLexique(join(process.cwd(), "content", "lexique"));

describe("import SQL", () => {
  it("double les apostrophes et refuse le caractère nul", () => {
    expect(litteral("l'eau")).toBe("'l''eau'");
    expect(() => litteral("a\0b")).toThrow();
  });

  it("produit une transaction qui importe chaque fiche", () => {
    const sql = sqlImport(fiches, entrees, copie);
    expect(sql.startsWith("begin;")).toBe(true);
    expect(sql.trimEnd().endsWith("commit;")).toBe(true);
    expect(sql).toContain("'dal-tadka', 'asie-du-sud', 'draft'");
    // Aucune apostrophe droite du contenu ne peut fermer un littéral.
    expect(sql.split("'").length % 2).toBe(1);
  });

  it("importe le lexique, les remplacements et l'index de recherche", () => {
    const sql = sqlImport(fiches, entrees, copie);
    expect(sql).toContain("insert into public.glossary_entries");
    expect(sql).toContain("insert into public.substitutions");
    expect(sql).toContain("select public.recalculer_derives(id) from public.recipes;");
    // Une fiche modifiée dans le site n'est plus écrasée par le fichier du dépôt.
    expect(sql).toContain("public.fiche_importee(");
    // Un texte masqué par l'administrateur n'est pas remis en ligne.
    expect(sql).toContain("and v.hidden_at is null;");
    expect(sql).toContain("insert into public.search_entries");
    expect(sql).toContain("'asa-foetida'");
    // Les mots retirés du contenu sont retirés de la base.
    expect(sql).toMatch(/delete from public\.glossary_entries where slug not in \(/);
  });

  it("donne la même empreinte à une fiche inchangée", () => {
    const [dal] = fiches;
    if (!dal) throw new Error("aucune fiche");
    expect(empreinte(dal)).toBe(empreinte(structuredClone(dal)));
    expect(empreinte(dal)).not.toBe(empreinte({ ...dal, portions: 6 }));
  });
});
