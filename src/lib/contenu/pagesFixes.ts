/**
 * Pages fixes (CA13.1, planche J6 B) : textes écrits en Markdown simple dans `content/pages/<langue>/`,
 * lus à la construction. Aucune bibliothèque : on ne prend que ce dont ces pages ont besoin
 * (titres ##, ###, paragraphes, listes, **gras**, *italique*, [liens](…)).
 */
import { z } from "zod";
import { parse } from "yaml";

export const PAGES_FIXES = [
  "mentions-legales",
  "confidentialite",
  "conditions",
  "regles",
  "comment-on-verifie",
  "securite-en-cuisine",
  "accessibilite",
  "a-propos",
] as const;
export type IdPageFixe = (typeof PAGES_FIXES)[number];

const schemaEnTete = z.object({
  titre: z.string().min(2).max(80),
  description: z.string().min(10).max(200),
  maj: z
    .union([z.string(), z.date()])
    .transform((d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d))
    .pipe(z.iso.date())
    // Une date de mise à jour à venir serait fausse pour le lecteur (marge d'un jour : fuseaux).
    .refine((d) => d <= new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), {
      message: "date de mise à jour dans le futur",
    }),
  essentiel: z.array(z.string().min(5)).max(8).optional(),
  alerte: z.string().min(5).optional(),
});
export type EnTetePageFixe = z.infer<typeof schemaEnTete>;

/** Un morceau de texte en ligne : simple, gras, italique ou lien. */
export type Morceau =
  | { t: "texte"; v: string }
  | { t: "gras"; v: Morceau[] }
  | { t: "italique"; v: string }
  | { t: "lien"; v: string; href: string };

export type Bloc =
  | { t: "h2"; id: string; v: Morceau[] }
  | { t: "h3"; v: Morceau[] }
  | { t: "p"; v: Morceau[] }
  | { t: "ul"; v: Morceau[][] }
  | { t: "ol"; v: Morceau[][] };

/** Adresses de liens acceptées : chemins du site, https et mailto. */
function hrefSur(href: string): boolean {
  return (
    /^\/[a-z0-9/#?=&_-]*$/i.test(href) ||
    /^https:\/\/[^\s"<>]+$/.test(href) ||
    /^mailto:[^\s"<>@]+@[^\s"<>]+$/.test(href)
  );
}

export function enLigne(texte: string): Morceau[] {
  const sortie: Morceau[] = [];
  const motif = /\*\*(.+?)\*\*|(?:\*|\b_)(.+?)(?:\*|_\b)|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let fin = 0;
  for (const m of texte.matchAll(motif)) {
    if (m.index > fin) sortie.push({ t: "texte", v: texte.slice(fin, m.index) });
    if (m[1] !== undefined) sortie.push({ t: "gras", v: enLigne(m[1]) });
    else if (m[2] !== undefined) sortie.push({ t: "italique", v: m[2] });
    else if (m[3] !== undefined && m[4] !== undefined) {
      if (!hrefSur(m[4])) throw new Error(`lien refusé : ${m[4]}`);
      sortie.push({ t: "lien", v: m[3], href: m[4] });
    }
    fin = m.index + m[0].length;
  }
  if (fin < texte.length) sortie.push({ t: "texte", v: texte.slice(fin) });
  return sortie;
}

/** Ancre d'un titre : « Qui nous aide » → « qui-nous-aide ». */
export function ancre(titre: string): string {
  return titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function blocs(markdown: string): Bloc[] {
  const sortie: Bloc[] = [];
  for (const paquet of markdown.trim().split(/\n\s*\n/)) {
    const lignes = paquet.split("\n").map((l) => l.trim());
    const premiere = lignes[0] ?? "";
    if (premiere.startsWith("## ")) {
      const titre = premiere.slice(3);
      sortie.push({ t: "h2", id: ancre(titre), v: enLigne(titre) });
    } else if (premiere.startsWith("### ")) {
      sortie.push({ t: "h3", v: enLigne(premiere.slice(4)) });
    } else if (lignes.every((l) => l.startsWith("- "))) {
      sortie.push({ t: "ul", v: lignes.map((l) => enLigne(l.slice(2))) });
    } else if (lignes.every((l) => /^\d+\. /.test(l))) {
      sortie.push({ t: "ol", v: lignes.map((l) => enLigne(l.replace(/^\d+\. /, ""))) });
    } else {
      sortie.push({ t: "p", v: enLigne(lignes.join(" ")) });
    }
  }
  return sortie;
}

export interface PageFixe {
  entete: EnTetePageFixe;
  blocs: Bloc[];
  essentiel: Morceau[][];
  /** Faux si la page n'existe pas encore dans la langue demandée (texte français montré). */
  traduite: boolean;
}

export function lirePageFixe(source: string, traduite = true): PageFixe {
  const morceaux = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!morceaux?.[1] || morceaux[2] === undefined) throw new Error("en-tête YAML manquant");
  const entete = schemaEnTete.parse(parse(morceaux[1]));
  return {
    entete,
    blocs: blocs(morceaux[2]),
    essentiel: (entete.essentiel ?? []).map(enLigne),
    traduite,
  };
}
