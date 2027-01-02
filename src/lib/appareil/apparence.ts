/**
 * Thème et taille du texte (CA8.2), propres à chaque appareil (choix de Lisow, planche J4).
 * Gardés dans localStorage (et non IndexedDB) : le petit script du <head> doit les lire
 * de façon synchrone, avant le premier affichage, pour éviter un éclair de la mauvaise couleur.
 */
import { CLE_ANNONCE } from "./annonce";
import { CLE_TABLE } from "./eviter";
import { CLE_COMPTE, montrerInitiale } from "./initiale";
import { CLE_NOUVEAU } from "./pastille";
import { CLE_SEMAINE } from "./prevue";
import { CLE_RACCOURCIS } from "./raccourcis";

export const THEMES = ["clair", "sombre", "auto"] as const;
export type Theme = (typeof THEMES)[number];
export const TAILLES = ["normale", "grande", "tres-grande"] as const;
export type Taille = (typeof TAILLES)[number];

const CLE_THEME = "wk-theme";
const CLE_TAILLE = "wk-texte";
export const CLES_APPAREIL = [
  CLE_THEME,
  CLE_TAILLE,
  CLE_NOUVEAU,
  CLE_RACCOURCIS,
  CLE_TABLE,
  CLE_COMPTE,
  CLE_SEMAINE,
  CLE_ANNONCE,
] as const;

/**
 * Script lancé dans le <head>, avant l'affichage : pose `data-theme`, `data-texte`,
 * `data-carnet-nouveau`, `data-table`, `data-annonce`, `data-semaine` et `data-compte` sur <html>.
 * Sans localStorage (navigation privée stricte), rien ne change.
 * Sans choix sur le site, une police agrandie dans le navigateur (16 px d'origine) compte comme un
 * choix : le site est écrit en px, il l'ignorerait sinon.
 * `data-iphone` : dans Safari sur iPhone, pas dans l'application installée, dont le carnet est à part.
 * `data-moment` (midi, soir) suit l'horloge de l'appareil : le titre de l'accueil dit « ce soir ».
 */
export const SCRIPT_APPAREIL = `var d=document.documentElement,h=new Date().getHours();d.dataset.moment=h>16||h<5?"soir":h>9&&h<14?"midi":"jour";if(/iPhone/.test(navigator.userAgent)&&!navigator.standalone)d.dataset.iphone="";try{var s=localStorage,t=s.getItem("${CLE_THEME}"),x=s.getItem("${CLE_TAILLE}"),m=s.getItem("${CLE_TABLE}"),c=s.getItem("${CLE_COMPTE}"),a=s.getItem("${CLE_ANNONCE}");if(t==="clair"||t==="sombre")d.dataset.theme=t;if(!x){var f=parseFloat(getComputedStyle(d).fontSize);x=f>=22?"tres-grande":f>=18?"grande":x}if(x==="grande"||x==="tres-grande")d.dataset.texte=x;if(s.getItem("${CLE_NOUVEAU}"))d.dataset.carnetNouveau="";if(m)d.dataset.table=m;if(a)d.dataset.annonce=a;if(s.getItem("${CLE_SEMAINE}"))d.dataset.semaine="";if(c){d.dataset.compte="";d.style.setProperty("--initiale",JSON.stringify(c))}}catch(e){}`;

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
  if (TAILLES.includes(x as Taille)) return x as Taille;
  // Pas de choix : ce que le script du <head> a déduit du navigateur.
  return (document.documentElement.dataset.texte as Taille | undefined) ?? "normale";
}

export function choisirTaille(taille: Taille): void {
  ecrireCle(CLE_TAILLE, taille);
  if (taille === "normale") delete document.documentElement.dataset.texte;
  else document.documentElement.dataset.texte = taille;
}

/** Pour « Télécharger mes données » : le fichier est fait sur l'appareil, pour la personne seule. */
export function lirePreferences(): { theme: Theme; taille: Taille; aEviter: string | null } {
  return { theme: lireTheme(), taille: lireTaille(), aEviter: lireCle(CLE_TABLE) };
}

export function effacerPreferences(): void {
  CLES_APPAREIL.forEach((c) => ecrireCle(c, null));
  const d = document.documentElement.dataset;
  delete d.theme;
  delete d.texte;
  delete d.carnetNouveau;
  delete d.table;
  delete d.annonce;
  montrerInitiale(null);
}
