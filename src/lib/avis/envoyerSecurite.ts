import "server-only";
import { captureException } from "@sentry/nextjs";
import type { Langue } from "./modeles";
import { envoyerCourriel } from "./resend";
import { courrielSecurite, type Securite } from "./securite";

/**
 * Envoie un e-mail de sécurité. Le geste est déjà fait : un échec d'envoi est noté chez Sentry (sans
 * l'adresse) et ne l'annule pas. Renvoie vrai si l'e-mail est parti, pour ne rien promettre à tort.
 */
export async function envoyerSecurite(
  a: string,
  genre: Securite,
  langue: Langue,
  idempotence: string,
  avantLe?: Date,
): Promise<boolean> {
  try {
    return await envoyerCourriel(a, courrielSecurite(genre, langue, avantLe), idempotence);
  } catch (e) {
    captureException(e);
    return false;
  }
}
