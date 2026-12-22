/**
 * Recalcul des portions (SPEC CA2.2).
 *
 * Module pur : aucun accès réseau, aucune dépendance au navigateur.
 * Le même code sert au navigateur, au serveur et aux tests.
 */

export type Unite = "g" | "kg" | "ml" | "cl" | "l" | "c_cafe" | "c_soupe" | "piece" | "pincee";

/**
 * Comment une quantité suit le nombre de portions.
 * - `cuisine` : arrondi de cuisine selon l'unité (cas général) ;
 * - `entier_ou_moitie` : œufs, oignons, gousses… en entiers ou en moitiés ;
 * - `exact` : levures et bicarbonate, qui suivent exactement le calcul ;
 * - `a_gouter` : sel, piment, épices fortes, affichés « à goûter ».
 */
export type RegleDose = "cuisine" | "entier_ou_moitie" | "exact" | "a_gouter";

export interface Dose {
  quantite: number;
  unite: Unite;
  regle: RegleDose;
}

export interface DoseCalculee {
  quantite: number;
  unite: Unite;
  aGouter: boolean;
}

/** Seuils au-delà desquels les temps de cuisson ne tiennent plus (SPEC CA2.2). */
export const FACTEUR_MAX_SANS_AVERTISSEMENT = 2;
export const FACTEUR_MIN_SANS_AVERTISSEMENT = 0.5;

const arrondirA = (valeur: number, pas: number): number => Math.round(valeur / pas) * pas;

/** Évite les restes de virgule flottante (0,30000000000000004). */
const propre = (valeur: number): number => Number(valeur.toFixed(3));

export function facteurPortions(origine: number, voulu: number): number {
  if (!Number.isInteger(origine) || origine < 1) {
    throw new RangeError("Le nombre de portions d'origine doit être un entier ≥ 1.");
  }
  if (!Number.isInteger(voulu) || voulu < 1) {
    throw new RangeError("Le nombre de portions voulu doit être un entier ≥ 1.");
  }
  return voulu / origine;
}

function arrondiCuisine(valeur: number, unite: Unite): number {
  switch (unite) {
    case "g":
    case "ml":
      if (valeur > 100) return arrondirA(valeur, 5);
      if (valeur >= 10) return Math.round(valeur);
      return Math.max(0.5, arrondirA(valeur, 0.5));
    case "cl":
      return Math.max(0.5, arrondirA(valeur, 0.5));
    case "kg":
    case "l":
      return Math.max(0.05, arrondirA(valeur, 0.05));
    case "c_cafe":
    case "c_soupe":
      return Math.max(0.25, arrondirA(valeur, 0.25));
    case "piece":
      return Math.max(0.5, arrondirA(valeur, 0.5));
    case "pincee":
      return Math.max(1, Math.round(valeur));
  }
}

/**
 * Calcule une dose pour un facteur donné.
 * Toujours depuis la dose d'origine, jamais en cascade.
 */
export function calculerDose(origine: Dose, facteur: number): DoseCalculee {
  if (!(facteur > 0) || !Number.isFinite(facteur)) {
    throw new RangeError("Le facteur doit être un nombre positif.");
  }
  const brut = origine.quantite * facteur;

  let quantite: number;
  switch (origine.regle) {
    case "exact":
      quantite = brut;
      break;
    case "entier_ou_moitie":
      quantite = Math.max(0.5, arrondirA(brut, 0.5));
      break;
    case "cuisine":
    case "a_gouter":
      quantite = arrondiCuisine(brut, origine.unite);
      break;
  }

  return {
    quantite: propre(quantite),
    unite: origine.unite,
    aGouter: origine.regle === "a_gouter",
  };
}

/** Vrai quand les temps de cuisson d'origine risquent de ne plus tenir. */
export function avertirTemps(facteur: number): boolean {
  return facteur > FACTEUR_MAX_SANS_AVERTISSEMENT || facteur < FACTEUR_MIN_SANS_AVERTISSEMENT;
}

const FRACTIONS: Record<number, string> = { 0.25: "¼", 0.5: "½", 0.75: "¾" };

/**
 * Écrit une quantité comme en cuisine : « 1 ½ », « ¼ », « 2,5 ».
 * Les quarts et les moitiés deviennent des fractions ; le reste garde la virgule française.
 */
export function ecrireQuantite(valeur: number): string {
  const entier = Math.floor(valeur);
  const reste = propre(valeur - entier);
  const fraction = FRACTIONS[reste];
  if (fraction) {
    // U+00A0 : espace insécable entre l'entier et la fraction.
    return entier === 0 ? fraction : `${entier} ${fraction}`;
  }
  if (reste === 0) return String(entier);
  return String(propre(valeur)).replace(".", ",");
}
