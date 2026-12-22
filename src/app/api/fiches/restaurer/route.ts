/**
 * Restaurer une ancienne version (planche J5 E2) : POST { version, motif }. Relecteurs seulement
 * (vérifié en base). Crée une nouvelle version identique à l'ancienne : rien n'est effacé.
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

const schema = z.strictObject({
  version: z.uuid(),
  motif: z.string().trim().min(3).max(500),
});

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  let d: z.infer<typeof schema>;
  try {
    const lu = schema.safeParse(await requete.json());
    if (!lu.success) {
      const motif = lu.error.issues.some((i) => i.path[0] === "motif");
      return reponse({ erreur: motif ? "motif" : "format" }, 400);
    }
    d = lu.data;
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const { error } = await client.rpc("restaurer_version", {
      p_version: d.version,
      p_motif: d.motif,
    });
    if (error) {
      if (error.code === "42501") return reponse({ erreur: "role" }, 403);
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      if (error.code === "22023") return reponse({ erreur: "motif" }, 400);
      throw new Error(`restaurer : ${error.code ?? ""} ${error.message}`);
    }
    fichesPubliees();
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
