/**
 * Retirer une façon de se connecter : POST { id, langue } → { email }, l'adresse du compte après coup.
 * Si elle portait l'adresse du compte, l'ancienne adresse est prévenue, comme pour un changement.
 */
import { z } from "zod";
import { envoyerSecurite } from "@/lib/avis/envoyerSecurite";
import { lireJson } from "@/lib/compte/email";
import { avecCompte, erreurBase, reponse, utilisateur } from "@/lib/compte/serveur";

const schema = z.strictObject({ id: z.uuid(), langue: z.enum(["fr", "en"]) });

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "format" }, 400);
    const connexion = moi.identities?.find((i) => i.identity_id === d.id);
    if (!connexion) return reponse({ erreur: "inconnue" }, 404);
    const { error } = await client.auth.unlinkIdentity(connexion);
    if (error?.code === "single_identity_not_deletable")
      return reponse({ erreur: "derniere" }, 409);
    if (error) throw erreurBase("retirer une connexion", error);
    const apres = await utilisateur(client);
    if (moi.email && apres && apres.email?.toLowerCase() !== moi.email.toLowerCase()) {
      const cle = `adresse-${moi.id}-${d.id}`;
      await envoyerSecurite(moi.email, "adresseChangee", d.langue, cle);
    }
    return reponse({ email: apres?.email ?? null });
  });
}
