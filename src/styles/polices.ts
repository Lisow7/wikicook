import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Bricolage_Grotesque,
} from "next/font/google";

/*
 * Polices auto-hébergées : next/font les télécharge à la construction et les sert depuis le site.
 * Aucune requête vers un service de polices extérieur pendant la visite (vie privée, CSP, vitesse).
 */
export const titre = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
  variable: "--police-titre",
});

export const texte = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
  variable: "--police-texte",
  // Pas de métriques de repli connues pour cette police : on garde le repli système tel quel.
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

export const chiffres = Atkinson_Hyperlegible_Mono({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
  variable: "--police-chiffres",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "monospace"],
  preload: false,
});
