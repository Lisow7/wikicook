/**
 * Lecture du lexique : `content/lexique/<catégorie>/<adresse>.yaml`, plus la copie datée des noms
 * Wikidata (`content/lexique/wikidata.json`, écrite par `scripts/contenu/wikidata.mts`).
 * Sert à la construction du site, au script de vérification et à l'import en base.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { normaliser } from "../domain/normaliser.ts";
import { incoherencesEntree, incoherencesLexique, schemaEntree, type Entree } from "./lexique.ts";

/** Langues copiées depuis Wikidata pour la partie « Autres langues » d'une fiche. */
export const LANGUES_WIKIDATA = [
  "fr",
  "en",
  "es",
  "it",
  "de",
  "pt",
  "hi",
  "ar",
  "zh",
  "ja",
] as const;

export const schemaCopieWikidata = z.strictObject({
  source: z.literal("https://www.wikidata.org"),
  licence: z.literal("CC0"),
  copie_du: z.iso.date(),
  entites: z.record(
    z.string().regex(/^Q[1-9][0-9]*$/),
    z.strictObject({
      libelles: z.partialRecord(z.enum(LANGUES_WIKIDATA), z.string().min(1).max(200)),
      alias: z.partialRecord(z.enum(LANGUES_WIKIDATA), z.array(z.string().min(1).max(200)).max(30)),
    }),
  ),
});
export type CopieWikidata = z.infer<typeof schemaCopieWikidata>;

const COPIE_VIDE: CopieWikidata = {
  source: "https://www.wikidata.org",
  licence: "CC0",
  copie_du: "2026-12-15",
  entites: {},
};

export type Lexique = { entrees: Entree[]; wikidata: CopieWikidata };

export function lireEntree(brut: string, fichier = "entrée"): Entree {
  let donnees: unknown;
  try {
    donnees = parse(brut, { schema: "core", uniqueKeys: true, maxAliasCount: 0 });
  } catch (e) {
    throw new Error(`${fichier} : YAML illisible : ${(e as Error).message}`);
  }
  const resultat = schemaEntree.safeParse(donnees);
  if (!resultat.success) {
    const liste = resultat.error.issues.map(
      (i) => `${i.path.join(".") || "(racine)"} : ${i.message}`,
    );
    throw new Error(`${fichier} :\n  - ${liste.join("\n  - ")}`);
  }
  const problemes = incoherencesEntree(resultat.data);
  if (problemes.length) throw new Error(`${fichier} :\n  - ${problemes.join("\n  - ")}`);
  return resultat.data;
}

/** Lit tout le lexique d'un dossier. Lève une erreur qui liste tous les problèmes trouvés. */
export function lireLexique(dossier: string): Lexique {
  const fichiers = readdirSync(dossier, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".yaml") && f.includes(sep))
    .sort();
  const entrees: Entree[] = [];
  const erreurs: string[] = [];
  for (const f of fichiers) {
    const chemin = join(dossier, f);
    const nom = relative(process.cwd(), chemin);
    try {
      const e = lireEntree(readFileSync(chemin, "utf8"), nom);
      const attendu = join(e.categorie, `${e.slug}.yaml`);
      if (f !== attendu) throw new Error(`${nom} : le fichier doit s’appeler ${attendu}`);
      entrees.push(e);
    } catch (e) {
      erreurs.push((e as Error).message);
    }
  }
  erreurs.push(...incoherencesLexique(entrees));

  const cheminCopie = join(dossier, "wikidata.json");
  let wikidata = COPIE_VIDE;
  if (existsSync(cheminCopie)) {
    const r = schemaCopieWikidata.safeParse(JSON.parse(readFileSync(cheminCopie, "utf8")));
    if (r.success) wikidata = r.data;
    else erreurs.push(`wikidata.json : ${r.error.issues.map((i) => i.message).join(", ")}`);
  }
  if (erreurs.length) throw new Error(erreurs.join("\n"));
  return { entrees, wikidata };
}

/**
 * Tous les noms sous lesquels on peut chercher une entrée : son nom, ses autres noms écrits à la
 * main, puis les libellés et alias Wikidata en français et en anglais (sans doublon).
 */
export function nomsDeRecherche(e: Entree, copie: CopieWikidata): string[] {
  const noms = [e.nom, ...e.autres_noms.map((n) => n.texte)];
  const w = e.wikidata ? copie.entites[e.wikidata] : undefined;
  if (w) {
    for (const l of ["fr", "en"] as const) {
      const libelle = w.libelles[l];
      if (libelle) noms.push(libelle);
      noms.push(...(w.alias[l] ?? []));
    }
  }
  const vus = new Set<string>();
  return noms.filter((n) => {
    const cle = normaliser(n);
    if (!cle || vus.has(cle)) return false;
    vus.add(cle);
    return true;
  });
}

/** Le nom de l'entrée dans chaque autre langue (Wikidata), pour « Autres langues ». */
export function autresLangues(e: Entree, copie: CopieWikidata): { langue: string; nom: string }[] {
  const w = e.wikidata ? copie.entites[e.wikidata] : undefined;
  if (!w) return [];
  return LANGUES_WIKIDATA.filter((l) => l !== e.langue && w.libelles[l]).map((l) => ({
    langue: l,
    nom: w.libelles[l] ?? "",
  }));
}
