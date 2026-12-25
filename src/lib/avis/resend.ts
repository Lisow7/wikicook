import "server-only";
import type { Courriel } from "./modeles";

/**
 * Envoi par l'API de Resend (région Irlande), sans bibliothèque : un seul appel HTTP.
 * Clé `RESEND_API_KEY` limitée à l'envoi depuis wikicook.fr. Sans clé (aperçus, poste local),
 * rien ne part. Hors Vercel, `RESEND_API_URL` peut viser un faux Resend local pour les tests.
 */
const EXPEDITEUR = "WikiCook <contact@wikicook.fr>";

function adresseApi(): string {
  const locale = process.env.RESEND_API_URL?.trim();
  if (!process.env.VERCEL && locale && /^http:\/\/127\.0\.0\.1:[0-9]+$/.test(locale)) return locale;
  return "https://api.resend.com";
}

/** Envoie un e-mail. Renvoie faux si l'envoi n'est pas branché ; lève une erreur si Resend refuse. */
export async function envoyerCourriel(
  a: string,
  courriel: Courriel,
  idempotence: string,
): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY?.trim();
  if (!cle) return false;
  const r = await fetch(`${adresseApi()}/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cle}`,
      "Content-Type": "application/json",
      // Resend n'envoie pas deux fois le même e-mail (24 h) : une relance ne fait pas de doublon.
      "Idempotency-Key": idempotence.slice(0, 256),
    },
    body: JSON.stringify({
      from: EXPEDITEUR,
      to: [a],
      subject: courriel.sujet,
      html: courriel.html,
      text: courriel.texte,
      ...(courriel.desabonnement && {
        headers: {
          "List-Unsubscribe": `<${courriel.desabonnement}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`Resend a répondu ${r.status}`);
  return true;
}
