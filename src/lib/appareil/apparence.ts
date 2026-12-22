/**
 * Thème et taille du texte (CA8.2), propres à chaque appareil (choix de Lisow, planche J4).
 * Gardés dans localStorage (et non IndexedDB) : le petit script du <head> doit les lire
 * de façon synchrone, avant le premier affichage, pour éviter un éclair de la mauvaise couleur.
 */
import { CLE_NOUVEAU } from "./pastille";
import { CLE_RACCOURCIS } from "./raccourcis";

export const THEMES = ["clair", "sombre", "auto"] as const;
export type Theme = (typeof THEMES)[number];
export const TAILLES = ["normale", "grande", "tres-grande"] as const;
export type Taille = (typeof TAILLES)[number];

const CLE_THEME = "wk-theme";
const CLE_TAILLE = "wk-texte";
export const CLES_APPAREIL = [CLE_THEME, CLE_TAILLE, CLE_NOUVEAU, CLE_RACCOURCIS] as const;

/**
 * Script lancé dans le <head>, avant l'affichage : pose `data-theme`, `data-texte` et
 * `data-carnet-nouveau` sur <html>. Sans localStorage (navigation privée stricte), rien ne change.
 */
export const SCRIPT_APPAREIL = `try{var d=document.documentElement,s=localStorage,t=s.getItem("${CLE_THEME}"),x=s.getItem("${CLE_TAILLE}");if(t==="clair"||t==="sombre")d.dataset.theme=t;if(x==="grande"||x==="tres-grande")d.dataset.texte=x;if(s.getItem("${CLE_NOUVEAU}"))d.dataset.carnetNouveau=""}catch(e){}`;

function lireCle(cle: string): string | null {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrireCle(cle: string, valeur: string | null): void {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, valeur);
  } catch {
    // Stockage refusé : le réglage vaut pour cette page seulement.
  }
}

export function lireTheme(): Theme {
  const t = lireCle(CLE_THEME);
  return t === "clair" || t === "sombre" ? t : "auto";
}

export function choisirTheme(theme: Theme): void {
  ecrireCle(CLE_THEME, theme === "auto" ? null : theme);
  if (theme === "auto") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

export function lireTaille(): Taille {
  const x = lireCle(CLE_TAILLE);
  return x === "grande" || x === "tres-grande" ? x : "normale";
}

export function choisirTaille(taille: Taille): void {
  ecrireCle(CLE_TAILLE, taille === "normale" ? null : taille);
  if (taille === "normale") delete document.documentElement.dataset.texte;
  else document.documentElement.dataset.texte = taille;
}

export function lirePreferences(): { theme: Theme; taille: Taille } {
  return { theme: lireTheme(), taille: lireTaille() };
}

export function effacerPreferences(): void {
  CLES_APPAREIL.forEach((c) => ecrireCle(c, null));
  const d = document.documentElement.dataset;
  delete d.theme;
  delete d.texte;
  delete d.carnetNouveau;
}
