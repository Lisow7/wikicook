/**
 * Vérifie les fiches d'amorçage et le lexique (SPEC § 10.2, « Contenu ») :
 * format et cohérence (schéma Zod), typographie française de chaque texte, et chaque ingrédient
 * de fiche relié à un mot du lexique.
 * Lancé en CI : `npm run check:contenu`.
 */
import { fileURLToPath } from "node:url";
import { ingredientsSansEntree } from "../src/lib/contenu/indexRecherche.ts";
import { lireFiches } from "../src/lib/contenu/lire.ts";
import type { Entree } from "../src/lib/contenu/lexique.ts";
import { lireLexique } from "../src/lib/contenu/lireLexique.ts";
import type { Fiche } from "../src/lib/contenu/schema.ts";
import { fautes } from "./verifier-typo.mts";

type Arbre = { [cle: string]: string | Arbre };

/** Transforme une fiche en arbre de textes (les nombres et booléens ne sont pas du texte à relire). */
export function textes(valeur: unknown): Arbre {
  const arbre: Arbre = {};
  const entrees = Array.isArray(valeur) ? valeur.entries() : Object.entries(valeur ?? {});
  for (const [cle, v] of entrees) {
    if (typeof v === "string") arbre[String(cle)] = v;
    else if (typeof v === "object" && v !== null) arbre[String(cle)] = textes(v);
  }
  return arbre;
}

/** Un nombre et son unité ne se séparent pas : « 8 min » s'écrit avec une espace insécable. */
export function unitesSeparees(arbre: Arbre, prefixe = ""): string[] {
  return Object.entries(arbre).flatMap(([cle, v]) => {
    const chemin = `${prefixe}${cle}`;
    if (typeof v !== "string") return unitesSeparees(v, `${chemin}.`);
    return / \d+ (min|h|g|kg|ml|cl|l|cm|°C)(?!\p{L})/u.test(` ${v}`)
      ? [`${chemin} : espace insécable attendue entre le nombre et l’unité`]
      : [];
  });
}

export function verifierFiche(fiche: Fiche): string[] {
  // Les adresses et identifiants ne sont pas du texte affiché.
  const { sources, ...reste } = fiche;
  const arbre = textes({
    ...reste,
    sources: sources.map(({ titre, auteur }) => ({ titre, auteur })),
  });
  return [...fautes(arbre), ...unitesSeparees(arbre)].map(
    (f) => `${fiche.region}/${fiche.slug} › ${f}`,
  );
}

export function verifierEntree(entree: Entree): string[] {
  const { sources, ...reste } = entree;
  const arbre = textes({ ...reste, sources: sources.map(({ titre }) => ({ titre })) });
  return [...fautes(arbre), ...unitesSeparees(arbre)].map(
    (f) => `lexique/${entree.categorie}/${entree.slug} › ${f}`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dossier = fileURLToPath(new URL("../content/seed", import.meta.url));
  let fiches: Fiche[];
  let entrees: Entree[];
  try {
    fiches = lireFiches(dossier);
    entrees = lireLexique(fileURLToPath(new URL("../content/lexique", import.meta.url))).entrees;
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
  const liste = [
    ...fiches.flatMap(verifierFiche),
    ...entrees.flatMap(verifierEntree),
    ...ingredientsSansEntree(fiches, entrees).map((m) => `lexique › ${m}`),
  ];
  if (liste.length) {
    console.error(liste.join("\n"));
    process.exit(1);
  }
  console.warn(`Contenu : ${fiches.length} fiche(s) et ${entrees.length} mot(s) valides.`);
}
