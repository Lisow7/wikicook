/**
 * « Toutes les recettes », rangées comme la carte d'un restaurant (planche « Toutes les recettes »,
 * version A) : un type de plat, quatre filtres qui s'additionnent, un tri. Aucun filtre ne porte
 * sur un allergène, car on ne promet jamais qu'une recette est « sans » : c'est « ma table » qui
 * prévient.
 */
import { ATTENTE_MAX } from "./choix.ts";
import type { Regime } from "./etiquettes.ts";

/** Dans l'ordre de la carte. */
export const TYPES = ["entree", "plat", "accompagnement", "dessert", "boisson", "base"] as const;
export type TypePlat = (typeof TYPES)[number];

export const NIVEAUX = ["facile", "moyen", "difficile"] as const;
export type Niveau = (typeof NIVEAUX)[number];

/** Préparation et cuisson réunies, en minutes, sans longue attente (voir `ATTENTE_MAX`). */
export const TEMPS = ["30", "60"] as const;

/** Une recette de la carte : juste de quoi la filtrer et la trier. */
export type Plat = {
  /** `région/slug`. */
  id: string;
  titre: string;
  type: TypePlat;
  minutes: number;
  /** Marinade, levée, repos au frais : en minutes. */
  attente: number;
  niveau: Niveau;
  regime: Regime | null;
  pays: readonly string[];
};

export const FILTRES = ["temps", "regime", "niveau", "pays"] as const;
export type Filtre = (typeof FILTRES)[number];

export const TRIS = ["rapide", "nom", "pays"] as const;
export type Tri = (typeof TRIS)[number];

export type Demande = { type: TypePlat | ""; tri: Tri } & Record<Filtre, string>;

export const SANS_FILTRE: Record<Filtre, string> = { temps: "", regime: "", niveau: "", pays: "" };
export const DEPART: Demande = { type: "", tri: "rapide", ...SANS_FILTRE };

/** Une recette végane est aussi végétarienne. */
const REPOND: Record<Filtre, (plat: Plat, valeur: string) => boolean> = {
  temps: (p, v) => p.minutes <= Number(v) && p.attente <= ATTENTE_MAX,
  regime: (p, v) => p.regime === "vegan" || p.regime === v,
  niveau: (p, v) => p.niveau === v,
  pays: (p, v) => p.pays.includes(v),
};

export function repond(plat: Plat, demande: Demande): boolean {
  return (
    (!demande.type || plat.type === demande.type) &&
    FILTRES.every((f) => !demande[f] || REPOND[f](plat, demande[f]))
  );
}

/** Combien de recettes resteraient avec ce choix de plus (ou à la place d'un autre). */
export function combien(plats: readonly Plat[], demande: Demande, choix: Partial<Demande>): number {
  const essai = { ...demande, ...choix };
  return plats.filter((p) => repond(p, essai)).length;
}

export const nombreDeFiltres = (demande: Demande): number =>
  FILTRES.filter((f) => demande[f]).length;

/**
 * Les recettes qui répondent, dans l'ordre demandé. À égalité, l'ordre alphabétique : `plats` arrive
 * déjà classé par titre, et le tri de JavaScript garde l'ordre des égaux.
 */
export function choisir<P extends Plat>(plats: readonly P[], demande: Demande): P[] {
  const gardes = plats.filter((p) => repond(p, demande));
  if (demande.tri === "rapide")
    return gardes.sort((a, b) => a.minutes + a.attente - b.minutes - b.attente);
  if (demande.tri === "pays") {
    // Sans pays reconnu, une recette passe après les autres.
    const rang = [...new Set(plats.map((p) => p.pays[0] ?? ""))].sort((a, b) =>
      a && b ? a.localeCompare(b) : Number(!a) - Number(!b),
    );
    return gardes.sort((a, b) => rang.indexOf(a.pays[0] ?? "") - rang.indexOf(b.pays[0] ?? ""));
  }
  return gardes;
}

/** Les valeurs possibles de chaque filtre pour ces recettes, sans celles qui ne mènent nulle part. */
export function valeurs(plats: readonly Plat[]): Record<Filtre, string[]> {
  const utiles = (filtre: Filtre, liste: readonly string[]) =>
    liste.filter((v) => plats.some((p) => REPOND[filtre](p, v)));
  return {
    temps: utiles("temps", TEMPS),
    regime: utiles("regime", ["vegetarien", "vegan"]),
    niveau: utiles("niveau", NIVEAUX),
    pays: [...new Set(plats.flatMap((p) => p.pays))].sort((a, b) => a.localeCompare(b)),
  };
}

/** Relit un choix gardé par le navigateur : ce qui n'existe pas, ou plus, est oublié. */
export function lireDemande(brut: string, plats: readonly Plat[]): Demande {
  let lu: Record<string, unknown> = {};
  try {
    const json: unknown = JSON.parse(brut);
    if (json && typeof json === "object") lu = json as Record<string, unknown>;
  } catch {
    // Rien de gardé, ou illisible : la carte entière.
  }
  const possibles = valeurs(plats);
  const demande: Demande = {
    ...DEPART,
    type: TYPES.find((t) => t === lu.type && plats.some((p) => p.type === t)) ?? DEPART.type,
    tri: TRIS.find((t) => t === lu.tri) ?? DEPART.tri,
  };
  for (const f of FILTRES) demande[f] = possibles[f].find((v) => v === lu[f]) ?? "";
  return demande;
}
