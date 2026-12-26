/**
 * Format d'une fiche d'amorçage (SPEC § 6.4 et F14).
 * Toute fiche est validée par ce schéma avant d'être affichée ou importée en base.
 * Les imports gardent l'extension `.ts` : ce module sert aussi aux scripts Node (sans bundler).
 */
import { z } from "zod";
import { REGIONS } from "./regions.ts";

const texte = z.string().trim().min(1);
const minutes = z
  .number()
  .int()
  .min(0)
  .max(24 * 60);

export const UNITES = ["g", "kg", "ml", "cl", "l", "c_cafe", "c_soupe", "piece", "pincee"] as const;
export const REGLES = ["cuisine", "entier_ou_moitie", "exact", "a_gouter"] as const;
/** Statuts possibles d'une fiche d'amorçage : « vérifiée » exige une relecture, faite en base (CA14.1). */
export const STATUTS = ["brouillon", "a_relire", "verifiee"] as const;

const ingredient = z.strictObject({
  /** Identifiant local à la fiche, utilisé par les étapes pour répéter les doses (CA1.3). */
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Entrée du lexique de cet ingrédient (CA5.4), si elle diffère de `id` (« ghee-tadka » → « ghee »). */
  lexique: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .optional(),
  nom: texte,
  /** Forme plurielle, pour les ingrédients comptés à la pièce (« 2 tomates »). */
  pluriel: texte.optional(),
  /** Force « d’ » devant le nom (h muet : « d’huile ») ; sinon déduit de la première lettre. */
  elision: z.boolean().optional(),
  detail: texte.optional(),
  quantite: z.number().positive(),
  unite: z.enum(UNITES),
  regle: z.enum(REGLES).default("cuisine"),
  facultatif: z.boolean().default(false),
});

/** `{id}` dans le texte d'une étape : la dose de cet ingrédient, répétée en gras (CA1.3). */
export const MARQUE_DOSE = /\{([a-z0-9-]+)\}/g;

const etape = z.strictObject({
  /**
   * Une action, verbe à l'infinitif en tête, repère sensoriel à la fin (CA1.4 et CA14.3).
   * Les doses s'écrivent `{id}` : « Rincer {toor-dal} à l’eau froide, jusqu’à ce que… ».
   */
  texte: texte,
  duree_min: minutes.optional(),
  /** Précision affichée sous l'étape (« en casserole · 8 min en autocuiseur »). */
  note: texte.optional(),
});

/** Identifiants des ingrédients cités dans une étape, dans l'ordre. */
export function dosesDe(texteEtape: string): string[] {
  return [...texteEtape.matchAll(MARQUE_DOSE)].map((m) => m[1] ?? "");
}

const source = z.strictObject({
  titre: texte,
  auteur: texte,
  url: z.url({ protocol: /^https$/ }),
  niveau: z.enum(["A", "B", "C"]),
  consulte_le: z.iso.date(),
});

export const schemaFiche = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  langue: z.enum(["fr", "en"]),
  titre: texte,
  nom_origine: z
    .strictObject({ texte: texte, transcription: texte.optional(), langue: z.string().min(2) })
    .optional(),
  region: z.enum(REGIONS.map((r) => r.id) as [string, ...string[]]),
  origine: z.array(texte).min(1),
  type: z.enum(["entree", "plat", "dessert", "accompagnement", "boisson", "base"]),
  statut: z.enum(STATUTS),
  accroche: texte,
  portions: z.number().int().min(1).max(50),
  preparation_min: minutes,
  cuisson_min: minutes,
  niveau: z.enum(["facile", "moyen", "difficile"]),
  prix: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  materiel: z.array(texte).default([]),
  mots_cles: z.array(texte).default([]),
  ingredients: z.array(z.strictObject({ groupe: texte, liste: z.array(ingredient).min(1) })).min(1),
  temps: z
    .array(z.strictObject({ titre: texte, duree_min: minutes, etapes: z.array(etape).min(1) }))
    .min(1),
  conservation: z.array(texte).default([]),
  si_ca_rate: z.array(z.strictObject({ probleme: texte, solution: texte })).default([]),
  remplacer: z
    .array(z.strictObject({ de: texte, vers: texte, ratio: texte.optional(), effet: texte }))
    .default([]),
  variantes: z.array(z.strictObject({ nom: texte, texte: texte })).default([]),
  conseils: z.array(texte).default([]),
  sources: z.array(source).min(1),
});

/** L'entrée du lexique d'un ingrédient de fiche. */
export function entreeDe(i: Ingredient): string {
  return i.lexique ?? i.id;
}

export type FicheEnTete = z.infer<typeof schemaFiche>;
export type Ingredient = z.infer<typeof ingredient>;
export type Etape = z.infer<typeof etape>;
export type Source = z.infer<typeof source>;

/**
 * Une fiche complète : l'en-tête YAML validé, plus l'histoire (paragraphes du corps). `verifieeLe` :
 * depuis quand la version en ligne est vérifiée, connu seulement de la base.
 */
export type Fiche = FicheEnTete & {
  histoire: string[];
  verifieeLe?: string;
  /** Date de la version en ligne ; inconnue pour une fiche lue dans le dépôt. */
  majLe?: string;
};

/**
 * Règles qui croisent plusieurs champs (le schéma seul ne les voit pas).
 * Renvoie la liste des problèmes, vide si la fiche est cohérente.
 */
export function incoherences(fiche: FicheEnTete): string[] {
  const problemes: string[] = [];
  const ids = fiche.ingredients.flatMap((g) => g.liste.map((i) => i.id));
  const vus = new Set<string>();
  for (const id of ids) {
    if (vus.has(id)) problemes.push(`ingrédient « ${id} » en double`);
    vus.add(id);
  }
  const utilises = new Set<string>();
  fiche.temps.forEach((t, ti) =>
    t.etapes.forEach((e, ei) => {
      for (const d of dosesDe(e.texte)) {
        if (!vus.has(d))
          problemes.push(`temps ${ti + 1}, étape ${ei + 1} : dose « ${d} » inconnue`);
        utilises.add(d);
      }
    }),
  );
  for (const id of ids) {
    if (!utilises.has(id)) problemes.push(`ingrédient « ${id} » utilisé dans aucune étape`);
  }
  for (const i of fiche.ingredients.flatMap((g) => g.liste)) {
    if (i.unite === "piece" && !i.pluriel) {
      problemes.push(`ingrédient « ${i.id} » compté à la pièce sans forme plurielle`);
    }
  }
  // CA14.1 : « vérifiée » = relue par quelqu'un d'autre que l'auteur, ce qui n'existe qu'en base.
  if (fiche.statut === "verifiee") {
    problemes.push(
      "une fiche d'amorçage ne peut pas être « vérifiée » : la relecture se fait sur le site",
    );
  }
  return problemes;
}
