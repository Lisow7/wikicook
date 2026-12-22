import * as Sentry from "@sentry/nextjs";
import { optionsCommunes } from "@/lib/observabilite/sentry";

export function register() {
  Sentry.init(optionsCommunes);
}

/** Erreurs des composants serveur, des routes et du proxy. */
export const onRequestError = Sentry.captureRequestError;
