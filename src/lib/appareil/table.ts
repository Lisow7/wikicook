/** « Ma table » sur l'appareil (F2, sans compte). Pour l'instant : le nombre de personnes. */
import { ecrire, lire } from "./stockage";

export const PERSONNES_MIN = 1;
export const PERSONNES_MAX = 24;

export function personnesValides(valeur: unknown): number | null {
  return typeof valeur === "number" &&
    Number.isInteger(valeur) &&
    valeur >= PERSONNES_MIN &&
    valeur <= PERSONNES_MAX
    ? valeur
    : null;
}

export async function lirePersonnes(): Promise<number | null> {
  const table = await lire("table");
  if (typeof table !== "object" || table === null) return null;
  return personnesValides((table as { personnes?: unknown }).personnes);
}

export async function retenirPersonnes(personnes: number): Promise<boolean> {
  if (personnesValides(personnes) === null) return false;
  const actuelle = await lire("table");
  const base = typeof actuelle === "object" && actuelle !== null ? actuelle : {};
  return ecrire("table", { ...base, personnes, majLe: Date.now() });
}

/** La table avec sa date de modification, pour la synchroniser avec le compte (CA7.4). */
export async function lireTableDatee(): Promise<{ personnes: number; majLe: number } | null> {
  const table = await lire("table");
  if (typeof table !== "object" || table === null) return null;
  const { personnes, majLe } = table as { personnes?: unknown; majLe?: unknown };
  const p = personnesValides(personnes);
  if (p === null) return null;
  // Retenue avant la synchronisation : date inconnue, la plus ancienne possible.
  return { personnes: p, majLe: typeof majLe === "number" ? majLe : 1 };
}

/** Pose la table reçue du compte, avec sa date d'origine. */
export async function poserTableDatee(personnes: number, majLe: number): Promise<boolean> {
  if (personnesValides(personnes) === null) return false;
  const actuelle = await lire("table");
  const base = typeof actuelle === "object" && actuelle !== null ? actuelle : {};
  return ecrire("table", { ...base, personnes, majLe });
}

/**
 * Le nombre de personnes réglé sur une fiche (« région/slug »), le temps de la visite : il suit dans le
 * mode cuisine et au retour d'un mot du lexique, sans changer « Ma table ».
 */
const cleChoix = (fiche: string) => `wk-pour:${fiche}`;

export function choixPersonnes(fiche: string): number | null {
  try {
    return personnesValides(Number(sessionStorage.getItem(cleChoix(fiche))));
  } catch {
    return null;
  }
}

export function choisirPersonnes(fiche: string, personnes: number): void {
  try {
    sessionStorage.setItem(cleChoix(fiche), String(personnes));
  } catch {
    // Stockage refusé : le nombre vaut pour cette page seulement.
  }
}
