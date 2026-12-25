/**
 * Mon compte > E-mails (planche J6 A6, CA8.5) : GET lit l'adresse et les deux choix ;
 * POST { signalement?, modifications? } les change. Désactivés par défaut.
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

const schema = z
  .strictObject({ signalement: z.boolean().optional(), modifications: z.boolean().optional() })
  .refine((d) => d.signalement !== undefined || d.modifications !== undefined);

export async function GET() {
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    const { data, error } = await client
      .from("profiles")
      .select("avis_signalement, avis_modifications")
      .eq("id", moi.id)
      .maybeSingle();
    if (error) throw new Error(`avis : ${error.code ?? ""} ${error.message}`);
    if (!data) return reponse({ erreur: "profil" }, 403);
    return reponse({
      email: moi.email ?? null,
      signalement: data.avis_signalement === true,
      modifications: data.avis_modifications === true,
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}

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
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    if (!moi.email) return reponse({ erreur: "adresse" }, 400);
    const { data, error } = await client
      .from("profiles")
      .update({
        ...(d.signalement !== undefined && { avis_signalement: d.signalement }),
        ...(d.modifications !== undefined && { avis_modifications: d.modifications }),
      })
      .eq("id", moi.id)
      .select("avis_signalement, avis_modifications")
      .maybeSingle();
    if (error) throw new Error(`avis : ${error.code ?? ""} ${error.message}`);
    if (!data) return reponse({ erreur: "profil" }, 403);
    return reponse({
      signalement: data.avis_signalement === true,
      modifications: data.avis_modifications === true,
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
