/**
 * Les étiquettes de l'accueil (planche « Les étiquettes de l'accueil ») : quatre choix rapides qui
 * s'additionnent. Tout se lit dans la fiche ; aucun choix ne porte sur un allergène, car on ne
 * promet jamais qu'une recette est « sans » : c'est « ma table » qui prévient.
 */
import type { Regime } from "./etiquettes.ts";

export const CHOIX = ["rapide", "vegetarien", "vegan", "prix"] as const;
export type Choix = (typeof CHOIX)[number];

/** « 30 min max » : préparation et cuisson réunies. */
export const RAPIDE_MAX = 30;

/** Les choix auxquels une recette répond ; une recette végane est aussi végétarienne. */
export function choixDe(recette: {
  minutes: number;
  prix: number;
  regime: Regime | null;
}): Choix[] {
  const repond: Record<Choix, boolean> = {
    rapide: recette.minutes <= RAPIDE_MAX,
    vegetarien: recette.regime !== null,
    vegan: recette.regime === "vegan",
    prix: recette.prix === 1,
  };
  return CHOIX.filter((c) => repond[c]);
}

/** « vegan rapide inconnu » → les choix connus, toujours dans le même ordre. */
export function lireChoix(mots: string): Choix[] {
  const liste = mots.split(" ");
  return CHOIX.filter((c) => liste.includes(c));
}

/**
 * Combien de recettes pour chaque combinaison exacte de choix : 16 nombres au plus à envoyer au
 * navigateur, quel que soit le nombre de fiches.
 */
export type Comptes = Record<string, number>;

export function compterParChoix(recettes: readonly (readonly Choix[])[]): Comptes {
  const comptes: Comptes = {};
  for (const choix of recettes) {
    const cle = choix.join(" ");
    comptes[cle] = (comptes[cle] ?? 0) + 1;
  }
  return comptes;
}

/** Combien de recettes répondent à tous ces choix à la fois. */
export function combien(comptes: Comptes, poses: readonly Choix[]): number {
  return Object.entries(comptes)
    .filter(([cle]) => poses.every((c) => cle.split(" ").includes(c)))
    .reduce((total, [, n]) => total + n, 0);
}
