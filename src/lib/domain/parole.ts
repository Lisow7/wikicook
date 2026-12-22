/**
 * Texte lu à voix haute dans le mode cuisine (planche J2, B4).
 *
 * La voix du téléphone lit mal les abréviations (« c. à café », « 750 ml », « ½ ») :
 * on écrit donc les doses en toutes lettres avant de les lui donner. Module pur, testé.
 */
import type { IngredientDose, LangueFiche, Segment } from "./doses";
import { calculerDose, type Unite } from "./portions";

/** [singulier, pluriel, genre] de chaque unité, à l'oral. */
const UNITES_PARLEES: Record<LangueFiche, Record<Unite, readonly [string, string, "m" | "f"]>> = {
  fr: {
    g: ["gramme", "grammes", "m"],
    kg: ["kilo", "kilos", "m"],
    ml: ["millilitre", "millilitres", "m"],
    cl: ["centilitre", "centilitres", "m"],
    l: ["litre", "litres", "m"],
    c_cafe: ["cuillère à café", "cuillères à café", "f"],
    c_soupe: ["cuillère à soupe", "cuillères à soupe", "f"],
    piece: ["", "", "m"],
    pincee: ["pincée", "pincées", "f"],
  },
  en: {
    g: ["gram", "grams", "m"],
    kg: ["kilo", "kilos", "m"],
    ml: ["millilitre", "millilitres", "m"],
    cl: ["centilitre", "centilitres", "m"],
    l: ["litre", "litres", "m"],
    c_cafe: ["teaspoon", "teaspoons", "m"],
    c_soupe: ["tablespoon", "tablespoons", "m"],
    piece: ["", "", "m"],
    pincee: ["pinch", "pinches", "m"],
  },
};

const VOYELLE = /^[aeiouyàâäéèêëîïôöûüœæh]/i;

const FRACTIONS_FR: Record<number, string> = { 0.25: "quart", 0.5: "demi", 0.75: "trois quarts" };

/** Une dose en français : « une cuillère et demie à café de sel », « une moitié d’oignon ». */
function doseFr(q: number, unite: Unite, ingredient: IngredientDose): string {
  const entier = Math.floor(q);
  const reste = Math.round((q - entier) * 100) / 100;
  const elision = ingredient.elision ?? VOYELLE.test(ingredient.nom);
  const de = (nom: string) => `${elision ? "d’" : "de "}${nom}`;

  if (unite === "piece") {
    const nom = q >= 2 && ingredient.pluriel ? ingredient.pluriel : ingredient.nom;
    // Le genre du nom n'est pas connu : « une moitié » s'accorde avec tout.
    if (entier === 0) return `une moitié ${de(ingredient.nom)}`;
    // En chiffres : la voix accorde « 1 » avec le nom (« une tomate »), ce que nous ne savons pas faire.
    return reste === 0 ? `${entier} ${nom}` : `${entier} ${nom} et une moitié`;
  }

  const [sing, plur, genre] = UNITES_PARLEES.fr[unite];
  const fraction = FRACTIONS_FR[reste];
  const un = genre === "f" ? "une" : "un";
  // « cuillère à café » : la fraction se place avant le complément (« une cuillère et demie à café »).
  const [tete, complement = ""] = (q >= 2 ? plur : sing).split(/(?= à )/);
  const accord = (f: string) => (f === "demi" && genre === "f" ? "demie" : f);

  let texte: string;
  if (entier === 0 && fraction === "demi") texte = `${genre === "f" ? "une" : "un"} demi-${sing}`;
  else if (entier === 0 && fraction)
    texte = `${fraction === "quart" ? "un quart" : fraction} de ${sing}`;
  else if (fraction) {
    const nombre = entier === 1 ? un : String(entier);
    texte = `${nombre} ${tete} et ${accord(fraction)}${complement}`;
  } else if (reste === 0) texte = `${entier === 1 ? un : String(entier)} ${q >= 2 ? plur : sing}`;
  // Une quantité exacte (levure) : la voix lit « zéro virgule trois ».
  else texte = `${String(q).replace(".", ",")} ${q >= 2 ? plur : sing}`;
  return `${texte} ${de(ingredient.nom)}`;
}

const FRACTIONS_EN: Record<number, string> = {
  0.25: "a quarter",
  0.5: "half a",
  0.75: "three quarters of a",
};

function doseEn(q: number, unite: Unite, ingredient: IngredientDose): string {
  const entier = Math.floor(q);
  const reste = Math.round((q - entier) * 100) / 100;
  if (unite === "piece") {
    const nom = q !== 1 && ingredient.pluriel ? ingredient.pluriel : ingredient.nom;
    return `${String(q)} ${nom}`;
  }
  const [sing, plur] = UNITES_PARLEES.en[unite];
  let texte: string;
  if (entier === 0 && FRACTIONS_EN[reste]) texte = `${FRACTIONS_EN[reste]} ${sing}`;
  else if (reste === 0.5) texte = `${entier} and a half ${plur}`;
  else texte = `${String(q)} ${q === 1 ? sing : plur}`;
  return `${texte} of ${ingredient.nom}`;
}

/** Une dose à l'oral : « 750 millilitres d’eau », « une cuillère et demie à café de sel ». */
export function doseParlee(
  ingredient: IngredientDose,
  facteur: number,
  langue: LangueFiche,
): string {
  const calcul = calculerDose(ingredient, facteur);
  return langue === "fr"
    ? doseFr(calcul.quantite, calcul.unite, ingredient)
    : doseEn(calcul.quantite, calcul.unite, ingredient);
}

/**
 * Le texte d'une étape à lire : les doses en toutes lettres, et quelques signes qui se lisent mal
 * remplacés (« · » devient une pause).
 */
export function etapeParlee(
  segments: readonly Segment[],
  ingredients: ReadonlyMap<string, IngredientDose>,
  facteur: number,
  langue: LangueFiche,
): string {
  return segments
    .map((s) => {
      if (s.type === "texte") return s.valeur;
      const ingredient = ingredients.get(s.id);
      return ingredient ? doseParlee(ingredient, facteur, langue) : s.valeur;
    })
    .join("")
    .replace(/\s*·\s*/g, ", ");
}
