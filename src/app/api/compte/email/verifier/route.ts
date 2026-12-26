/**
 * Valider le code reçu par e-mail (planche J6, A2-A3) : POST { email, code, langue, suite }.
 * Réponse : { aller } (la page suivante, comme après Google ou Discord) ou une erreur
 * « faux » / « trop » / « essais ». La base compte les essais par compte visé (`essayer_code`),
 * en plus des limites de Supabase.
 */
import { captureException } from "@sentry/nextjs";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { lireJson, schemaVerifierCode } from "@/lib/compte/email";
import {
  ABSENTE,
  clientSupabase,
  CompteIndisponible,
  erreurBase,
  LIMITE,
  origineRefusee,
  reponse,
} from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const d = await lireJson(requete, schemaVerifierCode);
  if (!d) return reponse({ erreur: "faux" }, 400);
  try {
    const client = await clientSupabase();
    const { error: limite } = await client.rpc("essayer_code", { p_email: d.email });
    if (limite?.code === LIMITE) return reponse({ erreur: "essais" }, 429);
    // Absente : le site peut être publié avant la mise à jour de la base.
    if (limite && limite.code !== ABSENTE) throw erreurBase("essais de code", limite);
    const { error } = await client.auth.verifyOtp({ email: d.email, token: d.code, type: "email" });
    if (error) {
      if (error.status === 429) return reponse({ erreur: "trop" }, 429);
      // Supabase répond « otp_expired » pour un code faux comme pour un code périmé.
      return reponse({ erreur: "faux" }, 400);
    }
    const aller = await destinationApresConnexion(client, d.langue, suiteValide(d.suite ?? null));
    if (!aller) return reponse({ erreur: "indisponible" }, 503);
    return reponse({ aller });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, e instanceof CompteIndisponible ? 503 : 500);
  }
}
