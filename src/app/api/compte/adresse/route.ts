/**
 * Changer d'adresse e-mail (planche « Mon compte ») : POST { email }. Supabase envoie un code à la
 * nouvelle adresse, et rien ne change tant qu'il n'est pas validé (/verifier).
 *
 * Une adresse qui a déjà un compte reçoit la même réponse : dire « déjà prise » révélerait qui est
 * inscrit. Son propriétaire, lui, est prévenu par e-mail.
 */
import { z } from "zod";
import { envoyerSecurite } from "@/lib/avis/envoyerSecurite";
import { lireJson } from "@/lib/compte/email";
import { avecCompte, erreurBase, langueDe, LIMITE, reponse } from "@/lib/compte/serveur";

const schema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).email(),
  langue: z.enum(["fr", "en"]),
});

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "format" }, 400);
    if (d.email === moi.email?.toLowerCase()) return reponse({ erreur: "meme" }, 400);
    const { error: limite } = await client.rpc("limiter_compte", { p_action: "adresse" });
    if (limite?.code === LIMITE) return reponse({ erreur: "trop" }, 429);
    if (limite) throw erreurBase("limite", limite);
    const { error } = await client.auth.updateUser({ email: d.email });
    if (!error) return reponse({ envoye: true });
    if (error.code === "email_exists") {
      const heure = Math.floor(Date.now() / 3_600_000);
      await envoyerSecurite(
        d.email,
        "adresseDejaPrise",
        langueDe(d.langue),
        `prise-${moi.id}-${d.email}-${heure}`,
      );
      return reponse({ envoye: true });
    }
    if (error.status === 429) return reponse({ erreur: "trop" }, 429);
    if (error.code === "email_address_invalid" || error.code === "validation_failed") {
      return reponse({ erreur: "format" }, 400);
    }
    throw erreurBase("changer d'adresse", error);
  });
}
