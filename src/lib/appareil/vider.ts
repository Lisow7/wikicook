/**
 * Vider l'appareil (« Mes données », suppression du compte) : tout ce que le site y a rangé, y compris
 * les brouillons, les étoiles données et les pages gardées pour lire hors connexion.
 */
import { effacerPreferences } from "./apparence";
import { remplacerCarnet } from "./carnet";
import { toutEffacer, toutLire } from "./stockage";

const PREFIXE = "wk-";

function cles(magasin: Storage): string[] {
  return Array.from({ length: magasin.length }, (_, i) => magasin.key(i)).filter(
    (c): c is string => c?.startsWith(PREFIXE) ?? false,
  );
}

/** Ce que l'appareil garde : le carnet et la table (IndexedDB), puis les réglages et brouillons. */
export async function lireAppareil(): Promise<Record<string, unknown>> {
  const garde: Record<string, unknown> = await toutLire();
  try {
    for (const c of cles(localStorage)) garde[c] = localStorage.getItem(c);
  } catch {
    // Stockage refusé : il n'y a rien à lire.
  }
  return garde;
}

export async function viderAppareil(): Promise<boolean> {
  const ok = await toutEffacer();
  effacerPreferences();
  if (ok) await remplacerCarnet({});
  try {
    for (const magasin of [localStorage, sessionStorage]) {
      for (const c of cles(magasin)) magasin.removeItem(c);
    }
    for (const nom of await caches.keys()) await caches.delete(nom);
  } catch {
    // Stockage ou cache refusé : rien n'y était gardé.
  }
  return ok;
}
