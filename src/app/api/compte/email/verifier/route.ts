/**
 * Valider le code reçu par e-mail (planche J6, A2-A3) : POST { email, code, langue, suite }.
 * Réponse : { aller } (la page suivante, comme après Google ou Discord) ou une erreur
 * « faux » / « expire » / « trop ». Supabase limite les essais.
 */
import { destinationApresConnexion } from "@/lib/compte/destination";
import { lireJson, schemaVerifierCode } from "@/lib/compte/email";
import { clientSupabase, CompteIndisponible, origineRefusee, reponse } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const d = await lireJson(requete, schemaVerifierCode);
  if (!d) return reponse({ erreur: "faux" }, 400);
  try {
    const client = await clientSupabase();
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
    return reponse({ erreur: "indisponible" }, e instanceof CompteIndisponible ? 503 : 500);
  }
}
