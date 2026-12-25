/**
 * Décider d'une recette demandée (boîte « À faire ») : POST { id, statut, vers, recette, reponse }.
 * L'afficher à l'ardoise, dire que quelqu'un l'écrit, la réunir avec une autre, la relier à une
 * recette en ligne, ou l'écarter avec une raison. Réservé aux relecteurs, vérifié en base.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";
import { ardoiseChangee } from "@/lib/data/ardoise";

const id = z.uuid();
const schema = z.discriminatedUnion("statut", [
  z.strictObject({ id, statut: z.enum(["listed", "writing"]) }),
  z.strictObject({ id, statut: z.literal("merged"), vers: z.uuid() }),
  z.strictObject({ id, statut: z.literal("published"), recette: z.uuid() }),
  z.strictObject({
    id,
    statut: z.literal("refused"),
    reponse: z.string().trim().min(3).max(1000),
  }),
]);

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
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const { error } = await client.rpc("decider_demande", {
      p_id: d.id,
      p_statut: d.statut,
      p_vers: d.statut === "merged" ? d.vers : null,
      p_recette: d.statut === "published" ? d.recette : null,
      p_reponse: d.statut === "refused" ? d.reponse : null,
    });
    if (error) {
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      if (error.code === "42501") return reponse({ erreur: "role" }, 403);
      // La demande ou la recette d'arrivée a changé entre-temps : la boîte se relit.
      if (error.code === "22023") return reponse({ erreur: "change" }, 409);
      throw new Error(`demande : ${error.code ?? ""} ${error.message}`);
    }
    ardoiseChangee();
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
