/**
 * Connexion Google par notre propre route (planche J6) : l'écran de Google affiche
 * wikicook.fr et non l'adresse technique de la base, ce qu'exige la validation de l'appli par Google.
 *
 * Parcours : /api/compte/google → Google (code + PKCE + nonce) → /api/compte/google/retour, qui
 * échange le code contre un jeton d'identité et le donne à Supabase (signInWithIdToken).
 * Le secret Google ne quitte jamais le serveur. Les imports gardent l'extension `.ts` (tests Node).
 */

export const AUTORISATION = "https://accounts.google.com/o/oauth2/v2/auth";
export const JETON = "https://oauth2.googleapis.com/token";
export const COOKIE = "wk_google";
/** Durée de vie de l'aller-retour chez Google. */
export const DUREE_S = 600;

export type ConfigGoogle = { clientId: string; secret: string };

/**
 * Configuration lue sur le serveur. Seules les origines listées (GOOGLE_ORIGINES, séparées par des
 * virgules, par défaut le site) passent par notre route : leur adresse de retour est déclarée chez
 * Google. Les aperçus Vercel, aux adresses changeantes, gardent la connexion par Supabase.
 */
export function configGoogle(
  origine: string,
  env: Record<string, string | undefined> = process.env,
): ConfigGoogle | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const secret = env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !secret) return null;
  const origines = (env.GOOGLE_ORIGINES ?? "https://wikicook.fr")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return origines.includes(origine) ? { clientId, secret } : null;
}

export function adresseRetour(origine: string): string {
  return `${origine}/api/compte/google/retour`;
}

function base64url(octets: Uint8Array): string {
  let binaire = "";
  for (const o of octets) binaire += String.fromCharCode(o);
  return btoa(binaire).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function aleatoire(octets = 32): string {
  return base64url(crypto.getRandomValues(new Uint8Array(octets)));
}

async function sha256(texte: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)));
}

/** Défi PKCE (S256) tiré du vérificateur. */
export async function defiPkce(verificateur: string): Promise<string> {
  return base64url(await sha256(verificateur));
}

/** Supabase compare le nonce du jeton au SHA-256 (hexadécimal) du nonce qu'on lui donne. */
export async function nonceHache(nonce: string): Promise<string> {
  return [...(await sha256(nonce))].map((o) => o.toString(16).padStart(2, "0")).join("");
}

export type Aller = {
  etat: string;
  nonce: string;
  verificateur: string;
  langue: "fr" | "en";
  suite: string | null;
  /** Vrai pour ajouter Google au compte déjà ouvert, et non pour se connecter. */
  ajout: boolean;
};

export function nouvelAller(langue: "fr" | "en", suite: string | null, ajout = false): Aller {
  return {
    etat: aleatoire(),
    nonce: aleatoire(),
    verificateur: aleatoire(48),
    langue,
    suite,
    ajout,
  };
}

export async function urlGoogle(config: ConfigGoogle, origine: string, a: Aller): Promise<URL> {
  const url = new URL(AUTORISATION);
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: adresseRetour(origine),
    response_type: "code",
    scope: "openid email profile",
    state: a.etat,
    nonce: await nonceHache(a.nonce),
    code_challenge: await defiPkce(a.verificateur),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url;
}

/** Le cookie de l'aller : HttpOnly, limité aux routes Google, 10 minutes. */
export function cookieAller(a: Aller, securise: boolean) {
  return {
    name: COOKIE,
    value: base64url(new TextEncoder().encode(JSON.stringify(a))),
    options: {
      httpOnly: true,
      secure: securise,
      sameSite: "lax" as const,
      path: "/api/compte/google",
      maxAge: DUREE_S,
    },
  };
}

export function lireAller(valeur: string | undefined): Aller | null {
  if (!valeur || valeur.length > 2000) return null;
  try {
    const brut = atob(valeur.replace(/-/g, "+").replace(/_/g, "/"));
    const octets = Uint8Array.from(brut, (c) => c.charCodeAt(0));
    const a = JSON.parse(new TextDecoder().decode(octets)) as Partial<Aller>;
    if (
      typeof a.etat !== "string" ||
      typeof a.nonce !== "string" ||
      typeof a.verificateur !== "string" ||
      (a.langue !== "fr" && a.langue !== "en") ||
      (a.suite !== null && typeof a.suite !== "string")
    )
      return null;
    return { ...(a as Aller), ajout: a.ajout === true };
  } catch {
    return null;
  }
}

/** Comparaison à temps constant (l'état ne doit pas fuir octet par octet). */
export function memeEtat(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let ecart = 0;
  for (let i = 0; i < a.length; i++) ecart |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return ecart === 0;
}

/** Échange le code contre le jeton d'identité de Google, ou null. */
export async function echangerCode(
  config: ConfigGoogle,
  origine: string,
  code: string,
  verificateur: string,
  appeler: typeof fetch = fetch,
): Promise<string | null> {
  try {
    const r = await appeler(JETON, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.secret,
        redirect_uri: adresseRetour(origine),
        grant_type: "authorization_code",
        code_verifier: verificateur,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return null;
    const corps = (await r.json()) as { id_token?: unknown };
    return typeof corps.id_token === "string" ? corps.id_token : null;
  } catch {
    return null;
  }
}
