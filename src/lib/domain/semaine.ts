/**
 * « Ma semaine » (planche « Surprendre, sauver, prévoir », les nappes) : sept soirs, du lundi au
 * dimanche. Une semaine tirée au sort suit quatre règles : des plats courts du lundi au vendredi,
 * jamais deux fois la même région de suite, trois plats de viande ou de poisson au plus, et un soir
 * de restes. Module pur : tout se calcule sur l'appareil.
 */
import type { IdFiche } from "@/lib/appareil/carnet";

export const JOURS = 7;
/** Du lundi au vendredi : préparation et cuisson réunies, en minutes. */
export const SOIR_COURT = 55;
/** Au-delà, il aurait fallu s'y mettre en rentrant : la recette attend le week-end. */
export const ATTENTE_COURTE = 30;
const CHAIR_MAX = 3;

export type PlatDuSoir = {
  id: IdFiche;
  region: string;
  minutes: number;
  attente: number;
  /** Viande, poisson ou fruits de mer. */
  chair: boolean;
  /** Jours de garde au réfrigérateur, une fois cuit ; 0 : à manger tout de suite. */
  garde: number;
};

/** Un soir : un plat, ses restes, ou rien (`null`, on ne cuisine pas). */
export type Soir = { fiche: IdFiche; reste?: true } | null;
export type Soirs = readonly Soir[];

export const SEMAINE_LIBRE: Soirs = Array.from({ length: JOURS }, () => null);

/** Lundi = 0. */
export const jourDeLaSemaine = (date: Date) => (date.getDay() + 6) % 7;

const pourCeSoir = (plat: PlatDuSoir, jour: number) =>
  jour > 4 || (plat.minutes <= SOIR_COURT && plat.attente <= ATTENTE_COURTE);

const preferer = <P>(liste: readonly P[], garde: (p: P) => boolean) => {
  const gardes = liste.filter(garde);
  return gardes.length ? gardes : liste;
};

const auSort = <P>(liste: readonly P[], hasard: () => number) =>
  liste[Math.floor(hasard() * liste.length)];

/** Les plats encore possibles ce soir-là, les mieux accordés à la veille et au lendemain d'abord. */
function candidats<P extends PlatDuSoir>(plats: readonly P[], soirs: Soirs, jour: number): P[] {
  const trouver = (j: number) => plats.find((p) => p.id === soirs[j]?.fiche);
  const voisines = [trouver(jour - 1)?.region, trouver(jour + 1)?.region];
  const chair = soirs.filter(
    (s, j) => j !== jour && s && !s.reste && plats.some((p) => p.id === s.fiche && p.chair),
  ).length;
  const libres = plats.filter((p) => pourCeSoir(p, jour) && !soirs.some((s) => s?.fiche === p.id));
  const legers = preferer(libres, (p) => chair < CHAIR_MAX || !p.chair);
  return [...preferer(legers, (p) => !voisines.includes(p.region))];
}

/** Une semaine entière. Trop peu de recettes pour cette table : les derniers soirs restent libres. */
export function tirerSemaine(plats: readonly PlatDuSoir[], hasard = Math.random): Soirs {
  const soirs: Soir[] = [...SEMAINE_LIBRE];
  for (let jour = 0; jour < JOURS; jour++) {
    // Le soir des restes : deux jours après un plat qui se garde.
    const avant = jour === 4 || jour === 3 ? soirs[jour - 2] : null;
    const garde = plats.find((p) => p.id === avant?.fiche)?.garde ?? 0;
    if (avant && !avant.reste && garde >= 2 && !soirs.some((s) => s?.reste)) {
      soirs[jour] = { fiche: avant.fiche, reste: true };
      continue;
    }
    const liste = candidats(plats, soirs, jour);
    // Lundi ou mardi, on commence par un plat qui fera deux soirs.
    const choisi = auSort(jour === 1 ? preferer(liste, (p) => p.garde >= 2) : liste, hasard);
    soirs[jour] = choisi ? { fiche: choisi.id } : null;
  }
  return soirs;
}

/** Trois idées pour un soir, sans celles qu'on vient de voir. */
export function ideesPour<P extends PlatDuSoir>(
  plats: readonly P[],
  soirs: Soirs,
  jour: number,
  vues: readonly IdFiche[] = [],
  hasard = Math.random,
): P[] {
  const idees: P[] = [];
  while (idees.length < 3) {
    const reste = candidats(plats, soirs, jour).filter((p) => !idees.includes(p));
    const autres = preferer(
      // Moins de trois plats bien accordés : on élargit à tous ceux qui sont libres ce soir-là.
      reste.length
        ? reste
        : plats.filter(
            (p) =>
              pourCeSoir(p, jour) && !idees.includes(p) && !soirs.some((s) => s?.fiche === p.id),
          ),
      (p) => !vues.includes(p.id),
    );
    const idee = auSort(autres, hasard);
    if (!idee) break;
    idees.push(idee);
  }
  return idees;
}

/** Le soir où ce plat a été cuisiné, si ses restes sont encore bons ; sinon -1. */
function cuisineLe(plats: readonly PlatDuSoir[], soirs: Soirs, jour: number, fiche: IdFiche) {
  const garde = plats.find((p) => p.id === fiche)?.garde ?? 0;
  return soirs.findIndex((s, j) => j < jour && s?.fiche === fiche && !s.reste && garde >= jour - j);
}

/** Les restes qu'on peut finir ce soir-là, les plus récents d'abord, avec leur jour de cuisine. */
export function restesPour(plats: readonly PlatDuSoir[], soirs: Soirs, jour: number) {
  return soirs
    .slice(0, jour)
    .flatMap((s, j) =>
      s &&
      !s.reste &&
      cuisineLe(plats, soirs, jour, s.fiche) === j &&
      // Un plat cuisiné en double fait deux soirs, pas trois.
      !soirs.some((x, i) => i !== jour && x?.reste && x.fiche === s.fiche)
        ? [{ fiche: s.fiche, jour: j }]
        : [],
    )
    .reverse();
}

/** Change un soir. Un plat enlevé emporte ses restes : on ne mange pas ce qu'on n'a pas cuisiné. */
export function changerSoir(
  plats: readonly PlatDuSoir[],
  soirs: Soirs,
  jour: number,
  soir: Soir,
): Soirs {
  const nouvelle = soirs.map((s, j) => (j === jour ? soir : s));
  return nouvelle.map((s, j) =>
    s?.reste && cuisineLe(plats, nouvelle, j, s.fiche) < 0 ? null : s,
  );
}

/** Ses restes sont prévus : il se cuisine en double. */
export const enDouble = (soirs: Soirs, soir: Soir) =>
  !!soir && !soir.reste && soirs.some((s) => s?.reste && s.fiche === soir.fiche);

/** Ce qu'il faut cuisiner, et pour combien : la base des courses. */
export const aCuisiner = (soirs: Soirs, personnes: number) =>
  soirs.flatMap((s) =>
    s && !s.reste ? [{ fiche: s.fiche, personnes: personnes * (enDouble(soirs, s) ? 2 : 1) }] : [],
  );
