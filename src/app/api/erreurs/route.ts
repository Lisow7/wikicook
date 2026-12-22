/**
 * Relais des erreurs du navigateur vers Sentry (UE). N'accepte que le DSN du site
 * et ne transmet ni cookies ni en-têtes de la requête d'origine.
 */
export { POST } from "@sentry/nextjs/tunnel";
