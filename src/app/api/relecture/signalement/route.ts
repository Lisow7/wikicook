/**
 * Traiter un signalement (planche J5 B3, D1) : POST { id, statut, reponse, bandeau }.
 * Le statut se change dans le site ; un message est ajouté au fil Discord des relecteurs, après
 * la réponse (si Discord ne répond pas, la décision reste enregistrée). Un signalement corrigé
 * prévient aussi la personne par e-mail, si elle l'a activé (planche J6 A7).
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { z } from "zod";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";
import { avisSignalement, type Avis } from "@/lib/avis/avertir";
import { envoyerCourriel } from "@/lib/avis/resend";
import { ecrireDansFil } from "@/lib/contribuer/discord";
import { fichesPubliees } from "@/lib/contribuer/fiches";
import { messageStatut, STATUTS_SIGNALEMENT } from "@/lib/domain/signalement";

const schema = z.strictObject({
  id: z.uuid(),
  statut: z.enum(STATUTS_SIGNALEMENT),
  reponse: z.string().trim().max(1000).optional(),
  bandeau: z.boolean().optional(),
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
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const { data, error } = await client.rpc("traiter_signalement", {
      p_id: d.id,
      p_statut: d.statut,
      p_reponse: d.reponse || null,
      p_bandeau: d.bandeau ?? null,
    });
    if (error) {
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      if (error.code === "42501") return reponse({ erreur: "role" }, 403);
      if (error.code === "22023") return reponse({ erreur: "reponse" }, 400);
      throw new Error(`traiter : ${error.code ?? ""} ${error.message}`);
    }
    // Le bandeau « allergène » d'une fiche a pu changer.
    if (d.bandeau !== undefined || d.statut === "fixed" || d.statut === "refused") fichesPubliees();
    const fil = typeof data === "string" ? data : null;
    // L'adresse se lit maintenant, avec la session du relecteur ; l'envoi part après la réponse.
    let avis: Avis | null = null;
    if (d.statut === "fixed") {
      try {
        avis = await avisSignalement(client, d.id);
      } catch (e) {
        captureException(e);
      }
    }
    if (fil || avis) {
      after(async () => {
        if (fil) {
          try {
            await ecrireDansFil(fil, messageStatut(d.statut, d.reponse || null));
          } catch (e) {
            captureException(e);
          }
        }
        if (avis) {
          try {
            await envoyerCourriel(avis.a, avis.courriel, avis.idempotence);
          } catch (e) {
            captureException(e);
          }
        }
      });
    }
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
