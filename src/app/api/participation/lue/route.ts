/** « J'ai compris » : POST { id }. La décision se range sous « Décisions passées ». */
import { z } from "zod";
import { lireJson } from "@/lib/compte/email";
import { avecCompte, erreurBase, reponse } from "@/lib/compte/serveur";

const schema = z.strictObject({ id: z.uuid() });

export function POST(requete: Request) {
  return avecCompte(requete, async (client) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "format" }, 400);
    const { error } = await client.rpc("lire_mesure", { p_id: d.id });
    if (error) throw erreurBase("décision lue", error);
    return reponse({ ok: true });
  });
}
