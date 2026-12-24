import "server-only";
import { z } from "zod";
import { GENRES, type Genre } from "@/lib/contenu/indexRecherche";
import { garderProches } from "@/lib/domain/recherche";

/**
 * Accès à la recherche (F4) et à « avec ce que j'ai » (CA4.4) : fonctions SQL appelées par l'API
 * de la base (PostgREST), depuis le serveur seulement, avec la clé publique (lecture, RLS).
 * Aucune requête SQL n'est construite ici : seulement des paramètres (CA4.7).
 */

export const LONGUEUR_MAX = 100;

/** Nettoie une saisie : espaces, caractères de contrôle, 100 caractères au plus (CA4.7). */
export function nettoyer(saisie: unknown): string {
  if (typeof saisie !== "string") return "";
  return saisie
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, LONGUEUR_MAX);
}

export function estGenre(valeur: unknown): valeur is Genre {
  return typeof valeur === "string" && (GENRES as readonly string[]).includes(valeur);
}

const resultat = z.object({
  genre: z.enum(GENRES),
  slug: z.string(),
  titre: z.string(),
  sous_titre: z.string(),
  region_id: z.string().nullable(),
  donnees: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
  score: z.number(),
  nom_trouve: z.string().nullable(),
  total: z.number(),
});
export type Resultat = z.infer<typeof resultat>;

const recetteTrouvee = z.object({
  slug: z.string(),
  region_id: z.string(),
  titre: z.string().nullable(),
  minutes: z.number(),
  statut: z.string(),
  presents: z.number(),
  total: z.number(),
  remplaces: z.array(z.object({ slug: z.string(), nom: z.string(), par: z.string() })),
  manques: z.array(
    z.object({ slug: z.string(), nom: z.string(), a_gouter: z.boolean(), omissible: z.boolean() }),
  ),
});
export type RecetteTrouvee = z.infer<typeof recetteTrouvee>;

export class RechercheIndisponible extends Error {
  /** Cause courte et sans secret (« réponse 401 », « base non configurée ») : aide au diagnostic. */
  readonly raison: string;
  constructor(raison: string) {
    super(`Recherche indisponible : ${raison}`);
    this.name = "RechercheIndisponible";
    this.raison = raison;
  }
}

async function appeler(fonction: string, parametres: Record<string, unknown>): Promise<unknown> {
  // Tolère une adresse collée avec « /rest/v1 », une barre finale ou des espaces.
  const url = process.env.SUPABASE_URL?.trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const cle = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !cle) throw new RechercheIndisponible("base non configurée");
  const entetes: Record<string, string> = { apikey: cle, "Content-Type": "application/json" };
  // Ancienne clé « anon » (un jeton) : l'API l'attend aussi en Authorization.
  if (cle.startsWith("eyJ")) entetes.Authorization = `Bearer ${cle}`;
  let reponse: Response;
  try {
    reponse = await fetch(`${url}/rest/v1/rpc/${fonction}`, {
      method: "POST",
      headers: entetes,
      body: JSON.stringify(parametres),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    throw new RechercheIndisponible((e as Error).name);
  }
  if (!reponse.ok) {
    // Code d'erreur de l'API (« 42501 » = droit manquant, « PGRST301 » = clé refusée…), sans secret.
    const corps = (await reponse.json().catch(() => null)) as { code?: unknown } | null;
    const code = typeof corps?.code === "string" ? ` ${corps.code.slice(0, 20)}` : "";
    throw new RechercheIndisponible(`réponse ${reponse.status}${code}`);
  }
  return reponse.json();
}

/** Ce que la base rend au plus par genre : assez pour trier ici ce qui ressemble vraiment. */
const PAR_GENRE_MAX = 50;

/** Au plus `parGenre` résultats de chaque genre ; `total` dit combien il y en a pour de bon. */
export async function rechercher(
  saisie: string,
  genre: Genre | null = null,
  parGenre = 5,
): Promise<Resultat[]> {
  const texte = nettoyer(saisie);
  if (texte.length < 2) return [];
  const brut = await appeler("rechercher", {
    p_texte: texte,
    p_genre: genre,
    p_par_genre: PAR_GENRE_MAX,
  });
  const parGenres = new Map<Genre, Resultat[]>();
  for (const r of garderProches(z.array(resultat).parse(brut), texte))
    parGenres.set(r.genre, [...(parGenres.get(r.genre) ?? []), r]);
  return [...parGenres.values()].flatMap((liste) =>
    liste.slice(0, parGenre).map((r) => ({ ...r, total: liste.length })),
  );
}

export async function avecCeQueJai(
  ingredients: string[],
  placard: boolean,
): Promise<RecetteTrouvee[]> {
  const liste = [...new Set(ingredients.filter((i) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(i)))].slice(
    0,
    30,
  );
  if (!liste.length) return [];
  const brut = await appeler("avec_ce_que_jai", {
    p_ingredients: liste,
    p_placard: placard,
    p_limite: 20,
  });
  return z.array(recetteTrouvee).parse(brut);
}
