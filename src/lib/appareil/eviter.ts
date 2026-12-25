/**
 * Ce que « ma table » évite (planche F16) : un régime et des allergènes. Une allergie est une donnée
 * de santé : elle reste sur l'appareil et n'est jamais envoyée, même avec un compte (décision de
 * Lisow, 22/12/2026). Elle a donc sa propre clé, à part de la table synchronisée (`table.ts`).
 *
 * Dans localStorage, pour que le script du <head> la pose sur <html data-table="gluten vegan">
 * avant l'affichage : `styles/table.css` allume alors les étiquettes rouges et les avertissements,
 * déjà présents dans la page. Le serveur envoie la même page à tout le monde.
 */
import type { Allergene, Regime } from "@/lib/domain/etiquettes";

export const CLE_TABLE = "wk-table";

export type AEviter = { regime: Regime | null; allergenes: Allergene[] };

const estRegime = (mot: string): mot is Regime => mot === "vegan" || mot === "vegetarien";

/** « gluten lait vegan » → le régime et les allergènes ; les mots inconnus sont ignorés. */
export function lireMots(texte: string | null, connus: readonly Allergene[]): AEviter {
  const mots = (texte ?? "").split(" ");
  return {
    regime: mots.find(estRegime) ?? null,
    allergenes: connus.filter((a) => mots.includes(a)),
  };
}

export function lireAEviter(connus: readonly Allergene[]): AEviter {
  try {
    return lireMots(localStorage.getItem(CLE_TABLE), connus);
  } catch {
    return { regime: null, allergenes: [] };
  }
}

/** « Ma table » évite-t-elle ce plat ? `pasPour` : « gluten lait vegan ». Lu sur l'appareil. */
export function estEvite(pasPour: string): boolean {
  const mots = pasPour.split(" ");
  return (document.documentElement.dataset.table ?? "")
    .split(" ")
    .some((m) => m && mots.includes(m));
}

/** Retient le choix et l'applique à la page. Faux si l'appareil refuse de le garder. */
export function choisirAEviter({ regime, allergenes }: AEviter): boolean {
  const mots = [...allergenes, ...(regime ? [regime] : [])].join(" ");
  if (mots) document.documentElement.dataset.table = mots;
  else delete document.documentElement.dataset.table;
  try {
    if (mots) localStorage.setItem(CLE_TABLE, mots);
    else localStorage.removeItem(CLE_TABLE);
    return true;
  } catch {
    return false;
  }
}
