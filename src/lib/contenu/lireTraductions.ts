/**
 * Lecture de `content/traductions/en/` : un fichier par fiche (`recettes/<région>/<adresse>.yaml`)
 * et par mot (`lexique/<adresse>.yaml`). Sert à la construction du site et aux tests.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import type { Textes } from "./traduction.ts";

const schemaTraduction = z.strictObject({
  /** Aucune relecture n'existe encore pour une traduction. */
  statut: z.literal("a_relire"),
  textes: z.array(z.strictObject({ fr: z.string().min(1), en: z.string() })).min(1),
});

/** Toutes les traductions, rangées par adresse : `recettes/europe/crepes`, `lexique/ail`. */
export function lireTraductions(dossier: string): Map<string, Textes> {
  const traductions = new Map<string, Textes>();
  const fichiers = readdirSync(dossier, { recursive: true, encoding: "utf8" });
  for (const f of fichiers.filter((x) => x.endsWith(".yaml")).sort()) {
    const lu = schemaTraduction.safeParse(
      parse(readFileSync(join(dossier, f), "utf8"), {
        schema: "core",
        uniqueKeys: true,
        maxAliasCount: 0,
      }),
    );
    if (!lu.success) throw new Error(`${f} : ${z.prettifyError(lu.error)}`);
    traductions.set(
      f.replace(/\.yaml$/, "").replaceAll(sep, "/"),
      new Map(lu.data.textes.map((t) => [t.fr, t.en])),
    );
  }
  return traductions;
}
