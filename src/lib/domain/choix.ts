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
/** Au-delà, l'attente (marinade, repos au frais) se remarque : le plat n'est pas prêt en 30 min. */
export const ATTENTE_MAX = 10;

type Durees = {
  preparation_min: number;
  cuisson_min: number;
  temps: readonly { duree_min: number }[];
};

/** Les minutes passées à cuisiner, et celles où l'on attend, lues dans le déroulé de la fiche. */
export function dureesDe(fiche: Durees): { minutes: number; attente: number } {
  const minutes = fiche.preparation_min + fiche.cuisson_min;
  const deroule = fiche.temps.reduce((total, t) => total + t.duree_min, 0);
  return { minutes, attente: Math.max(0, deroule - minutes) };
}

/** Une attente assez longue pour qu'on la dise avant de choisir la recette. */
export const attenteLongue = ({ attente }: { attente: number }) => attente > ATTENTE_MAX;

/**
 * L'attente telle qu'on la dit : à l'heure près dès 3 h, en jours dès 24 h. Lue dans le déroulé,
 * elle est faite d'arrondis : « 12 h 20 » serait faussement précis.
 */
export function arrondirAttente(attente: number): { jours: number; minutes: number } {
  if (attente >= 24 * 60) return { jours: Math.round(attente / (24 * 60)), minutes: 0 };
  const pas = attente >= 180 ? 60 : 5;
  return { jours: 0, minutes: Math.round(attente / pas) * pas };
}

/** Dès 8 h d'attente, on ne mange pas le jour même : combien de jours avant s'y mettre (sinon 0). */
export const joursAvant = ({ attente }: { attente: number }) =>
  attente >= 480 ? Math.max(1, arrondirAttente(attente).jours) : 0;

/** Le temps avant de manger : cuisine et longue attente réunies. */
export const dureeTotale = (d: { minutes: number; attente: number }) =>
  d.minutes + (attenteLongue(d) ? d.attente : 0);

/** « Prêt en 30 min » pour de vrai : un tiramisu se monte vite, mais attend 4 h au frais. */
export function estRapide({ minutes, attente }: { minutes: number; attente: number }): boolean {
  return minutes <= RAPIDE_MAX && attente <= ATTENTE_MAX;
}

/** Les choix auxquels une recette répond ; une recette végane est aussi végétarienne. */
export function choixDe(recette: {
  minutes: number;
  attente: number;
  prix: number;
  regime: Regime | null;
}): Choix[] {
  const repond: Record<Choix, boolean> = {
    rapide: estRapide(recette),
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
