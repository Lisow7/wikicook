/**
 * « Moi aussi », sur l'ardoise : POST { id, oui, jeton }. Une voix par personne et par plat, qui se
 * retire. Rend le nombre de voix à jour.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  refusDeGestion,
  reponse,
} from "@/lib/compte/serveur";
import { ouvrirSession } from "@/lib/compte/session";

const schema = z.strictObject({
  id: z.uuid(),
  oui: z.boolean(),
  jeton: z.string().max(2048).default(""),
});

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  let d: z.infer<typeof schema>;
  try {
    const lu = schema.safeParse(await requete.json());
    if (!lu.success) return reponse({ erreur: "format" }, 400);
    d = lu.data;
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  try {
    const client = await clientSupabase();
    const refus = await ouvrirSession(client, d.jeton);
    if (refus) return reponse({ erreur: refus }, refus === "trop" ? 429 : 403);
    const { data, error } = await client.rpc("voter_demande", { p_demande: d.id, p_oui: d.oui });
    if (error) {
      const refuse = refusDeGestion(error);
      if (refuse) return refuse;
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      throw new Error(`voter : ${error.code ?? ""} ${error.message}`);
    }
    return reponse({ voix: data as number });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
