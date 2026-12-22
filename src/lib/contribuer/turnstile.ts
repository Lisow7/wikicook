import "server-only";

/**
 * Cloudflare Turnstile (SPEC § 8.4, couche 2), vérifié côté serveur à chaque envoi.
 * Hors production (aperçus, local, CI), les clés d'essai officielles de Cloudflare laissent
 * toujours passer : on teste le parcours sans dépendre d'un compte.
 */
const SECRET_ESSAI = "1x0000000000000000000000000000000AA";
export const CLE_SITE_ESSAI = "1x00000000000000000000AA";

export function cleSiteTurnstile(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || CLE_SITE_ESSAI;
}

function secret(): string | null {
  const s = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (s) return s;
  // En production, jamais de clé d'essai : sans vraie clé, on refuse.
  return process.env.VERCEL_ENV === "production" ? null : SECRET_ESSAI;
}

/** Vrai si le jeton vient d'un humain (selon Cloudflare). Une panne de Cloudflare = refus. */
export async function verifierTurnstile(jeton: string, ip: string | null): Promise<boolean> {
  const cle = secret();
  if (!cle || !jeton || jeton.length > 2048) return false;
  const corps = new URLSearchParams({ secret: cle, response: jeton });
  if (ip) corps.set("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: corps,
      signal: AbortSignal.timeout(5000),
    });
    const lu = (await r.json()) as { success?: boolean };
    return lu.success === true;
  } catch {
    return false;
  }
}
