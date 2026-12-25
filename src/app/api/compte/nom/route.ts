/** Changer son nom affiché : POST { nom }. Les anciennes modifications prennent aussi ce nom. */
import { z } from "zod";
import { lireJson } from "@/lib/compte/email";
import { NOM_RESERVE, schemaNom } from "@/lib/compte/nom";
import { ABSENTE, avecCompte, erreurBase, LIMITE, reponse } from "@/lib/compte/serveur";

const schema = z.strictObject({ nom: schemaNom });

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "pseudo" }, 400);
    const { error: limite } = await client.rpc("limiter_compte", { p_action: "nom" });
    if (limite?.code === LIMITE) return reponse({ erreur: "trop" }, 429);
    if (limite && limite.code !== ABSENTE) throw erreurBase("limite", limite);
    const { data, error } = await client
      .from("profiles")
      .update({ pseudo: d.nom })
      .eq("id", moi.id)
      .select("pseudo")
      .maybeSingle();
    if (error?.code === NOM_RESERVE) return reponse({ erreur: "reserve" }, 409);
    if (error) throw erreurBase("nom", error);
    if (!data) return reponse({ erreur: "profil" }, 403);
    return reponse({ nom: data.pseudo as string });
  });
}
