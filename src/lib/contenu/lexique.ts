/**
 * Format d'une entrée du lexique (SPEC F5 et F6) : un mot de la cuisine, avec ses autres noms,
 * sa définition et, pour un ingrédient, ses allergènes et ses remplacements.
 * Une entrée = un fichier `content/lexique/<catégorie>/<adresse>.yaml`.
 * Les imports gardent l'extension `.ts` : ce module sert aussi aux scripts Node (sans bundler).
 */
import { z } from "zod";
import { REGIONS } from "./regions.ts";

/** Les 7 catégories du lexique (CA5.3), dans l'ordre d'affichage. */
export const CATEGORIES = [
  "ingredients",
  "fruits-et-legumes",
  "herbes-et-epices",
  "materiel",
  "vocabulaire-et-gestes",
  "techniques",
  "plats",
] as const;
export type Categorie = (typeof CATEGORIES)[number];

/** Catégories dont les entrées sont des ingrédients (allergènes, remplacements, « avec ce que j'ai »). */
export const CATEGORIES_INGREDIENTS: readonly Categorie[] = [
  "ingredients",
  "fruits-et-legumes",
  "herbes-et-epices",
];

export function estIngredient(categorie: Categorie): boolean {
  return CATEGORIES_INGREDIENTS.includes(categorie);
}

/** Les 14 allergènes à déclaration obligatoire dans l'UE (règlement 1169/2011, annexe II). */
export const ALLERGENES = [
  "gluten",
  "crustaces",
  "oeufs",
  "poissons",
  "arachides",
  "soja",
  "lait",
  "fruits-a-coque",
  "celeri",
  "moutarde",
  "sesame",
  "sulfites",
  "lupin",
  "mollusques",
] as const;

const texte = z.string().trim().min(1);
const adresse = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const source = z.strictObject({
  titre: texte,
  auteur: texte,
  url: z.url({ protocol: /^https$/ }),
  niveau: z.enum(["A", "B", "C"]),
  consulte_le: z.iso.date(),
});

const remplacement = z.strictObject({
  /**
   * Entrées du lexique qu'il faut avoir pour ce remplacement (toutes). Vide si le remplaçant
   * n'est pas (encore) dans le lexique. Sert à « avec ce que j'ai » : un ingrédient remplaçable
   * par ce qu'on a compte comme présent.
   */
  par: z.array(adresse).default([]),
  /** « Ne rien mettre » : l'ingrédient peut s'omettre. */
  omettre: z.boolean().default(false),
  /** Ce qu'on met à la place, en clair : « 1 gousse d’ail en plus ». */
  texte: texte,
  /** La dose de départ : « 1 pincée », « 200 g ». */
  pour: texte.optional(),
  /** La dose de remplacement : « 1 gousse, hachée ». */
  ratio: texte.optional(),
  /** Effet sur le goût, la texture ou la cuisson. */
  effet: texte,
});

export const schemaEntree = z.strictObject({
  slug: adresse,
  langue: z.enum(["fr", "en"]),
  categorie: z.enum(CATEGORIES),
  statut: z.enum(["brouillon", "a_relire"]),
  nom: texte,
  /** Autres noms écrits à la main (régions, langues, anciens noms) ; Wikidata en ajoute d'autres. */
  autres_noms: z.array(z.strictObject({ texte: texte, precision: texte.optional() })).default([]),
  definition: texte,
  /** Identifiant Wikidata (CA5.2) : noms et traductions copiés par `scripts/contenu/wikidata.mts`. */
  wikidata: z
    .string()
    .regex(/^Q[1-9][0-9]*$/)
    .optional(),
  regions: z.array(z.enum(REGIONS.map((r) => r.id) as [string, ...string[]])).default([]),
  // Ingrédients seulement :
  allergenes: z
    .strictObject({
      contient: z.array(z.enum(ALLERGENES)).default([]),
      /** Traces fréquentes dans les produits du commerce : « vérifiez l'étiquette » (CA2.4). */
      peut_contenir: z.array(z.enum(ALLERGENES)).default([]),
      note: texte.optional(),
    })
    .optional(),
  vegetarien: z.boolean().optional(),
  vegan: z.boolean().optional(),
  /** Placard de base : jamais compté comme manquant dans « avec ce que j'ai ». */
  placard: z.boolean().default(false),
  choisir: texte.optional(),
  saison: texte.optional(),
  conservation: texte.optional(),
  bon_a_savoir: texte.optional(),
  remplacer: z.array(remplacement).default([]),
  voir_aussi: z.array(adresse).default([]),
  sources: z.array(source).default([]),
});

export type Entree = z.infer<typeof schemaEntree>;
export type Remplacement = z.infer<typeof remplacement>;

/** Règles propres à une entrée, que le schéma seul ne voit pas. */
export function incoherencesEntree(e: Entree): string[] {
  const problemes: string[] = [];
  const ingredient = estIngredient(e.categorie);
  if (!ingredient) {
    if (e.allergenes) problemes.push("allergènes réservés aux ingrédients");
    if (e.remplacer.length) problemes.push("remplacements réservés aux ingrédients");
    if (e.placard) problemes.push("placard réservé aux ingrédients");
  }
  if (ingredient && (e.vegetarien === undefined || e.vegan === undefined)) {
    problemes.push("un ingrédient dit s’il est végétarien et végan");
  }
  if (e.vegan && e.vegetarien === false) problemes.push("végan mais pas végétarien");
  if (e.vegan && e.allergenes?.contient.includes("lait"))
    problemes.push("végan mais contient du lait");
  if (e.voir_aussi.includes(e.slug)) problemes.push("voir aussi : renvoie vers elle-même");
  for (const r of e.remplacer) {
    if (r.par.includes(e.slug))
      problemes.push(`remplacement « ${r.texte} » : se remplace par elle-même`);
    if (r.omettre && r.par.length)
      problemes.push(`remplacement « ${r.texte} » : omettre sans « par »`);
  }
  return problemes;
}

/**
 * Règles qui croisent toutes les entrées : adresses uniques (catégories comprises, car elles
 * partagent `/lexique/<adresse>`), renvois et remplacements vers des entrées qui existent.
 */
export function incoherencesLexique(entrees: Entree[]): string[] {
  const problemes: string[] = [];
  const vues = new Set<string>(CATEGORIES);
  for (const e of entrees) {
    if (vues.has(e.slug)) problemes.push(`adresse « ${e.slug} » en double (ou nom de catégorie)`);
    vues.add(e.slug);
  }
  const parSlug = new Map(entrees.map((e) => [e.slug, e]));
  for (const e of entrees) {
    for (const v of e.voir_aussi) {
      if (!parSlug.has(v)) problemes.push(`${e.slug} : voir aussi « ${v} » introuvable`);
    }
    for (const r of e.remplacer) {
      for (const p of r.par) {
        const cible = parSlug.get(p);
        if (!cible) problemes.push(`${e.slug} : remplacement par « ${p} » introuvable`);
        else if (!estIngredient(cible.categorie)) {
          problemes.push(`${e.slug} : « ${p} » n’est pas un ingrédient`);
        }
      }
    }
  }
  return problemes;
}

/**
 * Forme de recherche d'un texte : minuscules, sans accents ni ligatures, ponctuation en espaces.
 * Doit donner le même résultat que `public.normaliser()` en base (testé des deux côtés).
 */
export function normaliser(valeur: string): string {
  return valeur
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("æ", "ae")
    .replaceAll("ß", "ss")
    .replaceAll("ø", "o")
    .replaceAll("ł", "l")
    .replaceAll("đ", "d")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
