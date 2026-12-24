/**
 * Vérifier une fiche entière (planche « À faire ») : POST { version } marque la version courante
 * vérifiée, sans changer son contenu. La liste des fiches à vérifier vient de /api/relecture.
 * Réservé aux relecteurs, vérifié en base.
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
import { fichesPubliees } from "@/lib/contribuer/fiches";

const schema = z.strictObject({ version: z.uuid() });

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
    const { data, error } = await client.rpc("verifier_version", { p_version: d.version });
    if (error) {
      if (error.code === "40001") return reponse({ erreur: "conflit" }, 409);
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      if (error.code === "42501") return reponse({ erreur: "role", detail: error.message }, 403);
      throw new Error(`vérifier : ${error.code ?? ""} ${error.message}`);
    }
    fichesPubliees();
    return reponse({ ok: true, version: data });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
