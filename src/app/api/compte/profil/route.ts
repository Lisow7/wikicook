/**
 * Création du compte (CA8.4) : POST { pseudo, quinzeAns: true }.
 * Sans la case, rien n'est créé. Seules la case et sa date sont gardées.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import { NOM_RESERVE, schemaNom } from "@/lib/compte/nom";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";
import { rattacher } from "@/lib/contribuer/rattacher";

const schema = z.strictObject({
  pseudo: schemaNom,
  quinzeAns: z.literal(true),
  langue: z.enum(["fr", "en"]).default("fr"),
});

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  let donnees: z.infer<typeof schema>;
  try {
    const lu = schema.safeParse(await requete.json());
    if (!lu.success) {
      const age = lu.error.issues.some((i) => i.path[0] === "quinzeAns");
      return reponse({ erreur: age ? "age" : "pseudo" }, 400);
    }
    donnees = lu.data;
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    const { error } = await client.from("profiles").upsert(
      {
        id: moi.id,
        pseudo: donnees.pseudo,
        langue: donnees.langue,
        age_ok_le: new Date().toISOString(),
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error?.code === NOM_RESERVE) return reponse({ erreur: "reserve" }, 409);
    if (error) throw new Error(`profil : ${error.code ?? ""} ${error.message}`);
    await rattacher(client);
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
