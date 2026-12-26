import { optionsCommunes, ROUTE_RELAIS } from "./sentry";

/**
 * Une panne attrapée par une page de panne n'arrive pas toute seule jusqu'à Sentry. Celles du
 * serveur (elles portent un code, `digest`) y sont déjà : on n'envoie que celles du navigateur.
 */
export function prevenirPanne(erreur: unknown): void {
  if (!optionsCommunes.enabled) return;
  if (erreur instanceof Error && "digest" in erreur && erreur.digest) return;
  void import("@sentry/nextjs").then((Sentry) => {
    if (!Sentry.getClient()) Sentry.init({ ...optionsCommunes, tunnel: ROUTE_RELAIS });
    Sentry.captureException(erreur);
  });
}
