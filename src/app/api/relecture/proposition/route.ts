/**
 * Décider d'une proposition (planche J5 D2-D3) : POST { id, decision, motif }.
 * Valider publie la proposition ; demander ou refuser exige un motif, que l'auteur lit dans « Ma
 * participation », et reçoit par e-mail s'il l'a activé (planche J6 A6). « withdrawn » retire sa
 * propre proposition, sans motif.
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { z } from "zod";
import { avisProposition, type Avis } from "@/lib/avis/avertir";
import { envoyerCourriel } from "@/lib/avis/resend";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";
import { fichesPubliees } from "@/lib/contribuer/fiches";

const schema = z
  .strictObject({
    id: z.uuid(),
    decision: z.enum(["validated", "asked", "refused", "withdrawn"]),
    motif: z.string().trim().max(1000).optional(),
  })
  .refine((d) => !["asked", "refused"].includes(d.decision) || (d.motif ?? "").length >= 3, {
    path: ["motif"],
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
    const retrait = d.decision === "withdrawn";
    const { error } = retrait
      ? await client.rpc("retirer_proposition", { p_id: d.id })
      : await client.rpc("decider_proposition", {
          p_id: d.id,
          p_decision: d.decision,
          p_motif: d.motif || null,
        });
    if (error) {
      if (error.code === "40001") return reponse({ erreur: "conflit" }, 409);
      if (error.code === "P0002") return reponse({ erreur: "traitee" }, 404);
      if (error.code === "42501") return reponse({ erreur: "role", detail: error.message }, 403);
      if (error.code === "22023") return reponse({ erreur: "motif" }, 400);
      throw new Error(`décider : ${error.code ?? ""} ${error.message}`);
    }
    if (retrait) return reponse({ ok: true });
    if (d.decision === "validated") fichesPubliees();
    let avis: Avis | null = null;
    try {
      avis = await avisProposition(client, d.id);
    } catch (e) {
      captureException(e);
    }
    if (avis) {
      const { a, courriel, idempotence } = avis;
      after(async () => {
        try {
          await envoyerCourriel(a, courriel, idempotence);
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
