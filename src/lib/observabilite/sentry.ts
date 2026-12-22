/**
 * Réglages Sentry communs au navigateur et au serveur (SPEC § 9.4).
 *
 * - Données stockées dans l'UE (organisation Sentry créée en région EU).
 * - Aucune donnée personnelle : pas d'IP, pas de cookies, pas d'en-têtes, pas de corps de requête.
 * - Erreurs seulement : pas de traces de performance, pas d'enregistrement de session.
 * - Actif seulement sur Vercel (production et aperçus) : jamais en local ni en CI.
 * - Actif seulement pour notre dépôt : une copie du code déployée ailleurs ne nous envoie rien.
 *
 * Le DSN n'est pas un secret : il est conçu pour être lu par le navigateur.
 */
import type { BrowserOptions, ErrorEvent } from "@sentry/nextjs";

export const SENTRY_DSN =
  "https://40985ff556b105036b7a7a0d4e385381@o4511313868619776.ingest.de.sentry.io/4512599027679312";

/** Le navigateur envoie ses erreurs à notre propre domaine, qui les relaie : la CSP reste en `'self'`. */
export const ROUTE_RELAIS = "/api/erreurs";

const environnement = process.env.NEXT_PUBLIC_VERCEL_ENV;

/** Sentry reçoit-il les erreurs de ce déploiement ? Vercel donne le propriétaire du dépôt. */
export function sentryActif(env: string | undefined, proprietaire: string | undefined): boolean {
  return (env === "production" || env === "preview") && proprietaire?.toLowerCase() === "lisow7";
}

/**
 * Depuis la version 11 du SDK, `sendDefaultPii` n'a plus d'effet : c'est `dataCollection` qui décide.
 * `userInfo: false` demande aussi à Sentry de ne pas déduire l'IP (ni la ville) de la connexion.
 */
export const collecteMinimale = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
} satisfies BrowserOptions["dataCollection"];

export const optionsCommunes = {
  dsn: SENTRY_DSN,
  enabled: sentryActif(environnement, process.env.NEXT_PUBLIC_VERCEL_GIT_REPO_OWNER),
  environment: environnement ?? "local",
  dataCollection: collecteMinimale,
  tracesSampleRate: 0,
  beforeSend: retirerDonneesPersonnelles,
};

/** Retire tout ce qui pourrait identifier un visiteur avant l'envoi. */
export function retirerDonneesPersonnelles(evenement: ErrorEvent): ErrorEvent {
  delete evenement.user;
  if (evenement.request) {
    delete evenement.request.cookies;
    delete evenement.request.headers;
    delete evenement.request.data;
    if (evenement.request.url) {
      evenement.request.url = evenement.request.url.split("?")[0];
    }
    delete evenement.request.query_string;
  }
  return evenement;
}
