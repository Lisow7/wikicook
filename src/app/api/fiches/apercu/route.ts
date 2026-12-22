/**
 * Ce qui sera relu (planche J5 C3-C4) : POST { recette, contenu } → catégories et alertes,
 * calculées par la base comme à l'envoi, sans rien écrire.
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

const schema = z.strictObject({ recette: z.uuid(), contenu: z.record(z.string(), z.unknown()) });

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const texte = await requete.text();
  if (texte.length > 200_000) return reponse({ erreur: "format" }, 413);
  let donnees: z.infer<typeof schema>;
  try {
    const lu = schema.safeParse(JSON.parse(texte));
    if (!lu.success) return reponse({ erreur: "format" }, 400);
    donnees = lu.data;
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const { data, error } = await client
      .rpc("apercu_modification", { p_recette: donnees.recette, p_contenu: donnees.contenu })
      .single();
    if (error) {
      if (error.code === "42501") return reponse({ erreur: "connexion" }, 401);
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      if (error.code === "22023" || error.code === "22P02")
        return reponse({ erreur: "format" }, 400);
      throw new Error(`aperçu : ${error.code ?? ""} ${error.message}`);
    }
    const r = data as { categories: string[]; alerts: { code: string; detail: string }[] };
    return reponse({ categories: r.categories, alertes: r.alerts });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
