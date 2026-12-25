/**
 * Supprimer mon compte (CA8.3, planches J4 D4 et « Mon compte ») : POST { confirmation: true }.
 * Immédiat et définitif (choix de Lisow), confirmé par un e-mail. La base refuse au seul
 * administrateur du site : plus personne ne pourrait relire.
 */
import { z } from "zod";
import { envoyerSecurite } from "@/lib/avis/envoyerSecurite";
import { lireJson } from "@/lib/compte/email";
import { avecCompte, erreurBase, langueDe, reponse } from "@/lib/compte/serveur";

const schema = z.object({ confirmation: z.literal(true) });
const SEUL_ADMIN = "55000";

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    if (!(await lireJson(requete, schema))) return reponse({ erreur: "confirmation" }, 400);
    const { data: profil } = await client
      .from("profiles")
      .select("langue")
      .eq("id", moi.id)
      .maybeSingle();
    const { error } = await client.rpc("supprimer_mon_compte");
    if (error?.code === SEUL_ADMIN) return reponse({ erreur: "seul-admin" }, 409);
    if (error) throw erreurBase("supprimer", error);
    await client.auth.signOut({ scope: "local" });
    const courriel =
      profil !== null && moi.email
        ? await envoyerSecurite(
            moi.email,
            "compteSupprime",
            langueDe(profil.langue as string),
            `supprime-${moi.id}`,
          )
        : false;
    return reponse({ ok: true, courriel });
  });
}
