import "server-only";
import { captureException } from "@sentry/nextjs";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Accès au compte depuis le serveur (SPEC § 8.1) : client Supabase créé à chaque requête,
 * session dans des cookies HttpOnly, Secure, SameSite=Lax. La bibliothèque Supabase n'est
 * jamais envoyée au navigateur (budget JavaScript) : tout passe par nos routes /api/compte et /api/carnet.
 */

export class CompteIndisponible extends Error {
  constructor() {
    super("Connexion indisponible : base non configurée");
    this.name = "CompteIndisponible";
  }
}

function configuration(): { url: string; cle: string } {
  // Tolère une adresse collée avec « /rest/v1 », une barre finale ou des espaces (comme la recherche).
  const url = process.env.SUPABASE_URL?.trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const cle = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !cle) throw new CompteIndisponible();
  return { url, cle };
}

/** Au-delà, Supabase est en panne : mieux vaut le dire que laisser la page attendre. */
const DELAI_MAX = 8_000;

async function avecDelai(ressource: RequestInfo | URL, options?: RequestInit): Promise<Response> {
  const delai = AbortSignal.timeout(DELAI_MAX);
  const signal = options?.signal ? AbortSignal.any([options.signal, delai]) : delai;
  try {
    return await fetch(ressource, { ...options, signal });
  } catch (e) {
    // Supabase retente trois fois une lecture qui échoue, sauf si elle a été abandonnée : sans ce
    // changement de nom, l'attente passerait de 8 à près de 40 secondes.
    if (delai.aborted) throw new DOMException("Supabase ne répond pas", "AbortError");
    throw e;
  }
}

export async function clientSupabase() {
  const { url, cle } = configuration();
  const magasin = await cookies();
  return createServerClient(url, cle, {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (aPoser) => {
        for (const { name, value, options } of aPoser) {
          magasin.set(name, value, {
            ...options,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
          });
        }
      },
    },
    auth: { flowType: "pkce" },
    global: { fetch: avecDelai },
  });
}

/**
 * La session ouverte, anonyme ou non, vérifiée auprès de Supabase, ou null s'il n'y en a pas. Une
 * panne lève une erreur : la prendre pour « pas connecté » ferait perdre sa session à un membre.
 */
export async function personne(
  client: Awaited<ReturnType<typeof clientSupabase>>,
): Promise<User | null> {
  const { data, error } = await client.auth.getUser();
  if (!error) return data.user;
  // Session absente, expirée ou refusée : Supabase a bien répondu (4xx, sauf « trop de demandes »).
  const { status = 0 } = error;
  if (status >= 400 && status < 500 && status !== 408 && status !== 429) return null;
  throw new Error(`session : ${status} ${error.code ?? error.name}`);
}

/** La personne connectée à un vrai compte (jamais une session anonyme), ou null. */
export async function utilisateur(client: Awaited<ReturnType<typeof clientSupabase>>) {
  const qui = await personne(client);
  return qui && !qui.is_anonymous ? qui : null;
}

/**
 * Requête d'écriture venue d'une autre origine ? (protection CSRF en plus de SameSite=Lax).
 * Les navigateurs envoient toujours `Origin` sur un POST.
 */
export function origineRefusee(requete: Request): boolean {
  const origine = requete.headers.get("origin");
  return origine === null || origine !== new URL(requete.url).origin;
}

export const PAS_DE_CACHE = { "Cache-Control": "no-store" } as const;

export function reponse(corps: unknown, status = 200): Response {
  return Response.json(corps, { status, headers: PAS_DE_CACHE });
}

/** Fonction absente de la base : le site est en ligne avant la migration qui l'ajoute. */
export const ABSENTE = "PGRST202";
/** Limite de la base atteinte (`consommer_limite`). */
export const LIMITE = "54001";

/**
 * Écriture refusée par « Gestion » : contributions en pause pour tous, ou compte suspendu. Null pour
 * une autre erreur.
 */
export function refusDeGestion(error: { code?: string }): Response | null {
  if (error.code === "WK001") return reponse({ erreur: "pause" }, 423);
  if (error.code === "WK002") return reponse({ erreur: "suspendu" }, 403);
  return null;
}

export type Client = Awaited<ReturnType<typeof clientSupabase>>;

/**
 * Enveloppe commune des routes du compte : refuse une écriture venue d'un autre site, exige une
 * personne connectée, et répond « indisponible » si la base ne répond pas. L'erreur part chez
 * Sentry, sans rien dire de plus au navigateur.
 */
export async function avecCompte(
  requete: Request,
  agir: (client: Client, moi: User) => Promise<Response>,
): Promise<Response> {
  if (requete.method !== "GET" && origineRefusee(requete)) {
    return reponse({ erreur: "origine" }, 403);
  }
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    return await agir(client, moi);
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}

/**
 * Note la visite du jour (`profiles.vu_le`), une fois par jour au plus : c'est elle qui garde le
 * compte ouvert. Sans effet tant que la base n'a pas cette date. Un échec ne gêne pas la page.
 */
export async function noterVisite(client: Client, vuLe: unknown): Promise<void> {
  if (typeof vuLe !== "string" || vuLe >= new Date().toISOString().slice(0, 10)) return;
  const { error } = await client.rpc("noter_visite");
  if (error) captureException(erreurBase("visite", error));
}

/** Une erreur de la base, avec son code, pour Sentry. Jamais montrée à la personne. */
export function erreurBase(quoi: string, error: { code?: string; message: string }): Error {
  return new Error(`${quoi} : ${error.code ?? ""} ${error.message}`);
}

export const FOURNISSEURS = ["google", "discord"] as const;
export type Fournisseur = (typeof FOURNISSEURS)[number];

export function langueDe(valeur: string | null): "fr" | "en" {
  return valeur === "en" ? "en" : "fr";
}
