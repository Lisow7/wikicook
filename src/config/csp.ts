/**
 * Règles de contenu (CSP) envoyées au navigateur : la dernière barrière si un script étranger se
 * glissait dans une page. Deux versions, voir SPEC § 8.3 et DECISIONS.md.
 */
import { createHash } from "node:crypto";

const enDev = process.env.NODE_ENV === "development";

/** Seul domaine extérieur : l'anti-robot, chargé par les formulaires qui en ont besoin. */
const TURNSTILE = "https://challenges.cloudflare.com";

function assembler(scripts: string): string {
  return [
    "default-src 'self'",
    `script-src ${scripts}${enDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "worker-src 'self'",
    "manifest-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    `frame-src ${TURNSTILE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

/**
 * Pages publiques : fixe, sans nonce, pour garder le rendu statique.
 *
 * Constaté le 14/12/2026 par le test e2e « aucune erreur dans la console » : Next.js
 * injecte des scripts en ligne (données React) que ni SRI ni `'self'` n'autorisent.
 * Sans nonce, il faut donc `'unsafe-inline'` pour les scripts sur les pages statiques.
 * La protection contre l'injection repose alors sur : l'échappement de React, l'interdiction
 * de `dangerouslySetInnerHTML` (règle ESLint), le Markdown assaini, et le reste de la CSP
 * (aucun domaine extérieur, `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors`).
 */
export const CSP_PUBLIQUE = assembler(`'self' 'unsafe-inline' ${TURNSTILE}`);

/** Boîte « À faire », son bac à sable et « Gestion », dans les deux langues (src/i18n/routing.ts). */
const RELECTURE =
  /^\/(?:fr\/relecture(?:\/(?:essai|gestion))?|en\/review(?:\/(?:practice|management))?)\/?$/;

export const estRelecture = (chemin: string): boolean => RELECTURE.test(chemin);

/**
 * Page des relecteurs : elle montre des textes et des noms envoyés par n'importe qui, à quelqu'un qui
 * a tous les droits. Seuls s'y lancent les scripts qui portent le nombre tiré pour cette réponse
 * (nonce), ceux qu'ils chargent, et le petit script fixe du <head>, reconnu à son empreinte.
 */
export function cspRelecture(nonce: string, scriptFixe: string): string {
  const empreinte = createHash("sha256").update(scriptFixe).digest("base64");
  return assembler(`'self' 'nonce-${nonce}' 'strict-dynamic' 'sha256-${empreinte}'`);
}
