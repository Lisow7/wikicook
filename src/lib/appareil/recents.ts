/** Recherches récentes (planche J3, A1) : gardées sur l'appareil seulement, 6 au plus. */
import { ecrire, lire } from "./stockage";

export const RECENTS_MAX = 6;

/** Ajoute une recherche en tête, sans doublon (casse ignorée), et coupe la liste. */
export function ajouterRecent(liste: string[], saisie: string): string[] {
  const propre = saisie.trim().slice(0, 100);
  if (propre.length < 2) return liste;
  const autres = liste.filter((r) => r.toLocaleLowerCase() !== propre.toLocaleLowerCase());
  return [propre, ...autres].slice(0, RECENTS_MAX);
}

export function recentsValides(valeur: unknown): string[] {
  if (!Array.isArray(valeur)) return [];
  return valeur
    .filter((v): v is string => typeof v === "string" && v.length >= 2 && v.length <= 100)
    .slice(0, RECENTS_MAX);
}

export async function lireRecents(): Promise<string[]> {
  return recentsValides(await lire("recherches-recentes"));
}

export async function retenirRecent(saisie: string): Promise<void> {
  await ecrire("recherches-recentes", ajouterRecent(await lireRecents(), saisie));
}

export async function effacerRecents(): Promise<void> {
  await ecrire("recherches-recentes", []);
}
