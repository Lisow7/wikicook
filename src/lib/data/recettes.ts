import "server-only";
import { join } from "node:path";
import { captureException } from "@sentry/nextjs";
import { cache } from "react";
import { z } from "zod";
import { lireFiches } from "@/lib/contenu/lire";
import { regionParSlug, type Langue } from "@/lib/contenu/regions";
import { incoherences, schemaFiche, STATUTS, type Fiche } from "@/lib/contenu/schema";
import { traduireFiche } from "@/lib/contenu/traduction";
import { MOTIFS_RETRAIT, type MotifRetrait } from "@/lib/domain/gestion";
import { lireBase } from "./base";
import { textesAnglais } from "./traductions";

/**
 * Accès aux fiches (DECISIONS.md, 2026-12-17). Depuis le jalon 5, la base fait foi : le site lit
 * la version courante de chaque fiche (`fiches_publiees`), revalidée avec le même schéma que les
 * fichiers (une version invalide n'est jamais affichée). Les pages restent statiques ; une
 * publication les fait reconstruire (étiquette `fiches`). Sans base (poste local, base pas
 * encore migrée), les fiches d'amorçage de `content/seed/` servent, comme avant.
 */
const DOSSIER = join(process.cwd(), "content", "seed");
export const ETIQUETTE_FICHES = "fiches";

/**
 * Une publication depuis le site rafraîchit les pages tout de suite. L'import des fiches, lui,
 * écrit droit dans la base : sans cette durée, l'hébergeur garderait l'ancienne lecture pour
 * toujours, même après une nouvelle mise en ligne du site.
 */
const RELUES_APRES = 86400;

let duDepot: Fiche[] | undefined;

/**
 * Les fiches du dépôt : sources de l'import, et repli si la base ne répond pas. Lues une seule
 * fois : elles ne changent qu'avec le site, et les relire prenait l'essentiel du temps de
 * chaque page.
 */
export function fichesDuDepot(): Fiche[] {
  return (duDepot ??= lireFiches(DOSSIER));
}

const STATUT_DE_LA_BASE: Record<string, Fiche["statut"]> = {
  draft: "brouillon",
  to_review: "a_relire",
  verified: "verifiee",
};

const ligneBase = z.object({
  region: z.string(),
  slug: z.string(),
  statut: z.string(),
  contenu: z.record(z.string(), z.unknown()),
  // Absente tant que la base n'a pas la migration « deux états ».
  verifiee_le: z.string().nullish(),
  maj_le: z.string().nullish(),
});

/** Revalide une version lue en base ; null (et signalé à Sentry) si elle ne passe pas. */
export function ficheDeLaBase(ligne: unknown): Fiche | null {
  const lue = ligneBase.safeParse(ligne);
  if (!lue.success) return null;
  const { histoire, ...entete } = lue.data.contenu;
  const statut = STATUT_DE_LA_BASE[lue.data.statut];
  const fiche = schemaFiche.safeParse({ ...entete, statut: statut ?? entete.statut });
  const paragraphes = z
    .array(z.string().max(5000))
    .max(50)
    .safeParse(histoire ?? []);
  if (
    !fiche.success ||
    !paragraphes.success ||
    !(STATUTS as readonly string[]).includes(fiche.data.statut) ||
    fiche.data.region !== lue.data.region ||
    fiche.data.slug !== lue.data.slug ||
    // « Vérifiée » n'est refusé qu'aux fichiers : en base, c'est le résultat d'une relecture.
    incoherences({ ...fiche.data, statut: "brouillon" }).length > 0
  ) {
    return null;
  }
  const { verifiee_le: le, maj_le: maj } = lue.data;
  return {
    ...fiche.data,
    histoire: paragraphes.data,
    ...(le ? { verifieeLe: le } : {}),
    ...(maj ? { majLe: maj } : {}),
  };
}

/**
 * Fiches qui affichent « Allergène en vérification » (planche F4), sous la forme
 * `région/slug`. Sans base joignable : aucune.
 */
export const fichesEnAlerte = cache(async (): Promise<Set<string>> => {
  const lignes = await lireBase("fiches_en_alerte", ETIQUETTE_FICHES, RELUES_APRES);
  const alerte = z.object({ region: z.string(), slug: z.string() });
  return new Set(
    (lignes ?? []).flatMap((l) => {
      const a = alerte.safeParse(l);
      return a.success ? [`${a.data.region}/${a.data.slug}`] : [];
    }),
  );
});

/**
 * Moyenne des étoiles par fiche (`région/slug`), seulement à partir de 3 avis (planche E3).
 * Relue au plus toutes les heures : une note ne reconstruit pas toutes les pages.
 */
export const notesPubliques = cache(
  async (): Promise<Map<string, { moyenne: number; avis: number }>> => {
    const lignes = await lireBase("notes_publiques", ETIQUETTE_FICHES, 3600);
    const note = z.object({
      region: z.string(),
      slug: z.string(),
      moyenne: z.coerce.number().min(1).max(5),
      avis: z.number().int().min(3),
    });
    return new Map(
      (lignes ?? []).flatMap((l) => {
        const n = note.safeParse(l);
        return n.success
          ? [[`${n.data.region}/${n.data.slug}`, { moyenne: n.data.moyenne, avis: n.data.avis }]]
          : [];
      }),
    );
  },
);

/**
 * Les fiches se lisent par lots. Next.js garde chaque réponse dans un fichier : au-delà de 512 Ko,
 * deux pages construites en même temps s'écrivent l'une sur l'autre et l'abîment ; au-delà de 2 Mo,
 * il ne garde plus rien. Un lot pèse environ 230 Ko.
 */
const PAR_LOT = 30;

async function lignesPubliees(): Promise<unknown[] | null> {
  const lignes: unknown[] = [];
  for (;;) {
    const page = `order=region,slug&limit=${PAR_LOT}&offset=${lignes.length}`;
    const lot = await lireBase(`fiches_publiees?${page}`, ETIQUETTE_FICHES, RELUES_APRES);
    // Un lot manque : mieux vaut les fichiers qu'une partie des fiches.
    if (!lot) return null;
    lignes.push(...lot);
    if (lot.length < PAR_LOT) return lignes;
  }
}

/** Les fiches de la base seulement, ou null si elle ne répond pas. */
export async function fichesDeLaBase(): Promise<Fiche[] | null> {
  // Base pas encore migrée ou indisponible : on garde les fichiers.
  const lignes = await lignesPubliees();
  if (!lignes) return null;
  // Deux lots relus à quelques instants d'écart peuvent se chevaucher : une fiche ne compte qu'une fois.
  const fiches = new Map<string, Fiche>();
  for (const l of lignes) {
    const f = ficheDeLaBase(l);
    if (!f) captureException(new Error("Version de fiche invalide en base, ignorée"));
    else if (!fiches.has(`${f.region}/${f.slug}`)) fiches.set(`${f.region}/${f.slug}`, f);
  }
  return [...fiches.values()];
}

export interface RecetteRetiree {
  region: string;
  slug: string;
  titre: string;
  motif: MotifRetrait;
  le: string;
}

/**
 * Les recettes retirées par l'administrateur (planche « Garder la main ») : elles quittent toutes les
 * listes, et leur adresse dit pourquoi. Aucune si la base n'a pas encore cette fonction.
 */
export const recettesRetirees = cache(async (): Promise<RecetteRetiree[]> => {
  const lignes = await lireBase("recettes_retirees", ETIQUETTE_FICHES, RELUES_APRES);
  const retiree = z.object({
    region: z.string(),
    slug: z.string(),
    titre: z.string(),
    motif: z.enum(MOTIFS_RETRAIT),
    le: z.string(),
  });
  return (lignes ?? []).flatMap((l) => {
    const r = retiree.safeParse(l);
    return r.success ? [r.data] : [];
  });
});

/** Les originaux : les fiches de la base, plus celles du dépôt pas encore importées. */
export const fichesOriginales = cache(async (): Promise<Fiche[]> => {
  const cle = (f: { region: string; slug: string }) => `${f.region}/${f.slug}`;
  // Une recette retirée ne doit pas revenir par son fichier.
  const retirees = new Set((await recettesRetirees()).map(cle));
  const depot = fichesDuDepot().filter((f) => !retirees.has(cle(f)));
  const base = await fichesDeLaBase();
  if (!base) return depot;
  const enBase = new Set(base.map(cle));
  return [...base, ...depot.filter((f) => !enBase.has(cle(f)))];
});

/**
 * Toutes les fiches, dans la langue demandée. Une fiche pas encore traduite, ou dont le français a
 * changé depuis, reste dans sa langue : `fiche.langue` dit laquelle.
 */
export const toutesLesFiches = cache(async (langue: Langue): Promise<Fiche[]> => {
  const originales = await fichesOriginales();
  if (langue === "fr") return originales;
  return originales.map(
    (f) => traduireFiche(f, textesAnglais(`recettes/${f.region}/${f.slug}`)) ?? f,
  );
});

/** Vrai si la fiche se lit dans toutes les langues du site. */
export async function estTraduite(f: Pick<Fiche, "region" | "slug">): Promise<boolean> {
  return (await toutesLesFiches("en")).some(
    (x) => x.region === f.region && x.slug === f.slug && x.langue === "en",
  );
}

const parAdresse = (fiches: Fiche[], langue: Langue, slugRegion: string, slug: string) => {
  const region = regionParSlug(langue, slugRegion);
  return fiches.find((f) => f.region === region?.id && f.slug === slug) ?? null;
};

export async function retireeParAdresse(langue: Langue, slugRegion: string, slug: string) {
  const region = regionParSlug(langue, slugRegion);
  return (await recettesRetirees()).find((r) => r.region === region?.id && r.slug === slug) ?? null;
}

export async function ficheParAdresse(langue: Langue, slugRegion: string, slug: string) {
  return parAdresse(await toutesLesFiches(langue), langue, slugRegion, slug);
}

/** L'original, pour « Modifier » et l'historique : c'est lui qu'on corrige, la traduction suit. */
export async function originaleParAdresse(langue: Langue, slugRegion: string, slug: string) {
  return parAdresse(await fichesOriginales(), langue, slugRegion, slug);
}
