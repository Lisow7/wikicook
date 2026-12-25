/**
 * Valider la nouvelle adresse : POST { email, code }. L'ancienne adresse est prévenue aussitôt : si
 * quelqu'un d'autre a fait ce changement, la personne le sait et peut nous répondre.
 */
import { captureException } from "@sentry/nextjs";
import { envoyerSecurite } from "@/lib/avis/envoyerSecurite";
import { lireJson, schemaVerifierCode } from "@/lib/compte/email";
import { avecCompte, erreurBase, LIMITE, reponse } from "@/lib/compte/serveur";

const schema = schemaVerifierCode.pick({ email: true, code: true, langue: true });

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "faux" }, 400);
    const { error: limite } = await client.rpc("limiter_compte", { p_action: "code" });
    if (limite?.code === LIMITE) return reponse({ erreur: "trop" }, 429);
    if (limite) throw erreurBase("limite", limite);
    const { data, error } = await client.auth.verifyOtp({
      email: d.email,
      token: d.code,
      type: "email_change",
    });
    if (error?.status === 429) return reponse({ erreur: "trop" }, 429);
    if (error) return reponse({ erreur: "faux" }, 400);
    if (data.user?.id !== moi.id || data.user.email?.toLowerCase() !== d.email) {
      // Réglage « Secure email change » resté allumé : Supabase attend aussi l'ancienne adresse.
      throw new Error("changement d'adresse incomplet : vérifier les réglages de Supabase");
    }
    // Supabase garde l'ancienne adresse dans la fiche reçue à la première connexion : on la remplace.
    const fiche = await client.auth.updateUser({ data: { email: d.email } });
    if (fiche.error) captureException(erreurBase("adresse dans la fiche", fiche.error));
    const prevenue =
      Boolean(moi.email) &&
      (await envoyerSecurite(
        moi.email ?? "",
        "adresseChangee",
        d.langue,
        `adresse-${moi.id}-${Date.now()}`,
      ));
    return reponse({ email: data.user.email, prevenue });
  });
}
