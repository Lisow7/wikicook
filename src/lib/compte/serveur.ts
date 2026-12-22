import "server-only";
import { createServerClient } from "@supabase/ssr";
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
  });
}

/** La personne connectée, vérifiée auprès de Supabase (jamais seulement le cookie), ou null. */
export async function utilisateur(client: Awaited<ReturnType<typeof clientSupabase>>) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user || data.user.is_anonymous) return null;
  return data.user;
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

export const FOURNISSEURS = ["google", "discord"] as const;
export type Fournisseur = (typeof FOURNISSEURS)[number];

export function langueDe(valeur: string | null): "fr" | "en" {
  return valeur === "en" ? "en" : "fr";
}
