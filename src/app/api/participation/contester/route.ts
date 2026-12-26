/**
 * Contester un refus, ou une décision de l'administrateur (genre « mesure ») (DSA art. 17 et 20) : POST { genre, id, texte }, avec ou
 * sans compte. La demande revient dans la boîte des relecteurs. La base vérifie que c'est bien la
 * sienne, qu'elle est refusée depuis moins de 6 mois et qu'elle n'a pas déjà été contestée.
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { z } from "zod";
import { clientSupabase, CompteIndisponible, origineRefusee, reponse } from "@/lib/compte/serveur";
import { ecrireDansFil } from "@/lib/contribuer/discord";
import { messageContestation } from "@/lib/domain/signalement";

const schema = z.strictObject({
  genre: z.enum(["proposition", "signalement", "mesure"]),
  id: z.uuid(),
  texte: z.string().trim().min(3).max(1000),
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
    const { data: lu } = await client.auth.getUser();
    if (!lu.user) return reponse({ erreur: "connexion" }, 401);
    const { data, error } = await client.rpc("contester", {
      p_genre: d.genre,
      p_id: d.id,
      p_texte: d.texte,
    });
    if (error) {
      if (error.code === "P0002") return reponse({ erreur: "fini" }, 404);
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      if (error.code === "22023") return reponse({ erreur: "format" }, 400);
      if (error.code === "42501") return reponse({ erreur: "connexion" }, 401);
      throw new Error(`contester : ${error.code ?? ""} ${error.message}`);
    }
    // Un signalement urgent a déjà son fil : la suite s'y écrit. Le reste attend le résumé du jour.
    if (typeof data === "string") {
      after(async () => {
        try {
          await ecrireDansFil(data, messageContestation(d.texte));
        } catch (e) {
          captureException(e);
        }
      });
    }
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
