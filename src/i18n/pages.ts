import { routing } from "./routing";

type Chemin = keyof typeof routing.pathnames;
export type PageSimple = Exclude<Chemin, `${string}[${string}`>;

/** Les pages dont l'adresse ne contient rien à remplir : on peut y mener depuis une annonce. */
export const PAGES_SIMPLES = (Object.keys(routing.pathnames) as Chemin[]).filter(
  (p): p is PageSimple => !p.includes("["),
);

export const estPageSimple = (chemin: string): chemin is PageSimple =>
  (PAGES_SIMPLES as readonly string[]).includes(chemin);
