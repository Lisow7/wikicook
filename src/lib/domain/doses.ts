/**
 * Doses d'une fiche adaptées au nombre de portions (SPEC CA1.3 et CA2.2).
 * Module pur : le même calcul sert à la liste des ingrédients et aux doses répétées dans les étapes.
 */
import { calculerDose, ecrireQuantite, type RegleDose, type Unite } from "./portions";

export type LangueFiche = "fr" | "en";

export interface IngredientDose {
  nom: string;
  pluriel?: string;
  quantite: number;
  unite: Unite;
  regle: RegleDose;
  /** Force (ou refuse) « d’ » devant le nom ; sinon déduit de la première lettre. */
  elision?: boolean;
}

export interface DoseAffichee {
  /** « 200 g », « 1 et ½ c. à café », « 2 » (à la pièce). */
  quantite: string;
  /** Nom accordé : « tomate » ou « tomates ». */
  nom: string;
  aGouter: boolean;
}

/** Unités au singulier et au pluriel, dans la langue de la fiche. */
const UNITES: Record<LangueFiche, Record<Unite, readonly [string, string]>> = {
  fr: {
    g: ["g", "g"],
    kg: ["kg", "kg"],
    ml: ["ml", "ml"],
    cl: ["cl", "cl"],
    l: ["l", "l"],
    c_cafe: ["c. à café", "c. à café"],
    c_soupe: ["c. à soupe", "c. à soupe"],
    piece: ["", ""],
    pincee: ["pincée", "pincées"],
  },
  en: {
    g: ["g", "g"],
    kg: ["kg", "kg"],
    ml: ["ml", "ml"],
    cl: ["cl", "cl"],
    l: ["l", "l"],
    c_cafe: ["tsp", "tsp"],
    c_soupe: ["tbsp", "tbsp"],
    piece: ["", ""],
    pincee: ["pinch", "pinches"],
  },
};

/** En français, le pluriel commence à 2 (« 1,5 gousse ») ; en anglais, dès qu'on dépasse 1. */
function auPluriel(quantite: number, langue: LangueFiche): boolean {
  return langue === "fr" ? quantite >= 2 : quantite > 1;
}

/** Une quantité telle qu'elle est écrite dans la fiche, sans arrondi (relecture) : « 2,25 c. à café ». */
export function quantiteExacte(quantite: number, unite: string, langue: LangueFiche): string {
  const noms = (UNITES[langue] as Record<string, readonly [string, string]>)[unite];
  const nombre = quantite.toLocaleString(langue, { maximumFractionDigits: 10 });
  return `${nombre} ${noms ? noms[auPluriel(quantite, langue) ? 1 : 0] : unite}`.trim();
}

// U+00A0 : le nombre et son unité ne sont jamais coupés en fin de ligne.
const INSECABLE = "\u00a0";

export function doseAffichee(
  ingredient: IngredientDose,
  facteur: number,
  langue: LangueFiche,
): DoseAffichee {
  const calcul = calculerDose(ingredient, facteur);
  const pluriel = auPluriel(calcul.quantite, langue);
  const unite = UNITES[langue][calcul.unite][pluriel ? 1 : 0];
  const nombre = ecrireQuantite(calcul.quantite, calcul.unite, langue);
  const nom =
    calcul.unite === "piece" && pluriel && ingredient.pluriel ? ingredient.pluriel : ingredient.nom;
  return {
    quantite: unite ? `${nombre}${INSECABLE}${unite}` : nombre,
    nom,
    aGouter: calcul.aGouter,
  };
}

/** « 1 c. à soupe » → « 1 cuillère à soupe » : un lecteur d'écran épelle l'abréviation. */
export function enToutesLettres(quantite: string): string {
  const s = /^[1½¼¾]\s/.test(quantite) ? "" : "s";
  return quantite
    .replace("c. à", `cuillère${s} à`)
    .replace("tbsp", `tablespoon${s}`)
    .replace("tsp", `teaspoon${s}`);
}

// « de yaourt » : un « y » suivi d’une voyelle ne s’élide pas.
const VOYELLE = /^(?:[aeiouàâäéèêëîïôöûüœæ]|y(?![aeiou]))/i;

/**
 * La dose telle qu'elle s'écrit dans une phrase d'étape :
 * « 200 g de toor dal », « 750 ml d’eau », « 2 tomates », « 1 pincée d’asa-fœtida ».
 */
export function doseDansPhrase(
  ingredient: IngredientDose,
  facteur: number,
  langue: LangueFiche,
): string {
  const d = doseAffichee(ingredient, facteur, langue);
  if (langue === "en") return `${d.quantite} ${ingredient.unite === "pincee" ? "of " : ""}${d.nom}`;
  if (ingredient.unite === "piece") return `${d.quantite} ${d.nom}`;
  const elision = ingredient.elision ?? VOYELLE.test(d.nom);
  return `${d.quantite} ${elision ? "d’" : "de "}${d.nom}`;
}

export type Segment =
  | { type: "texte"; valeur: string }
  | { type: "dose"; valeur: string; id: string; aGouter: boolean };

/**
 * Découpe le texte d'une étape (« Rincer {toor-dal} à l’eau… ») en morceaux de texte et en doses
 * recalculées. Une marque inconnue reste telle quelle (la validation des fiches l'interdit déjà).
 */
export function segmenterEtape(
  texte: string,
  ingredients: ReadonlyMap<string, IngredientDose>,
  facteur: number,
  langue: LangueFiche,
): Segment[] {
  const segments: Segment[] = [];
  let reste = 0;
  for (const m of texte.matchAll(/\{([a-z0-9-]+)\}/g)) {
    const id = m[1] ?? "";
    const ingredient = ingredients.get(id);
    if (!ingredient) continue;
    if (m.index > reste) segments.push({ type: "texte", valeur: texte.slice(reste, m.index) });
    segments.push({
      type: "dose",
      id,
      valeur: doseDansPhrase(ingredient, facteur, langue),
      aGouter: ingredient.regle === "a_gouter",
    });
    reste = m.index + m[0].length;
  }
  if (reste < texte.length) segments.push({ type: "texte", valeur: texte.slice(reste) });
  return segments;
}

/**
 * Sépare l'action de ce qu'il faut guetter : « Rincer… » puis « jusqu’à ce que l’eau soit claire ».
 * Retire le repère du dernier morceau et le renvoie ; `null` quand la phrase continue après lui.
 */
export function couperGuet(segments: Segment[]): string | null {
  const fin = segments.at(-1);
  const m = fin?.type === "texte" && fin.valeur.match(/^(.*?),? ((?:jusqu’à|until) [^.]+)\.$/);
  if (!fin || !m || !m[2] || /, puis | then /.test(m[2])) return null;
  segments[segments.length - 1] = { type: "texte", valeur: `${m[1]}.` };
  return m[2];
}

/** Le texte d'une étape, doses comprises, sans mise en forme (données structurées, impression). */
export function etapeEnTexte(segments: readonly Segment[]): string {
  return segments.map((s) => s.valeur).join("");
}
