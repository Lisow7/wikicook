/**
 * Envoyer une modification (planche J5 C4, F2, F3) : POST { fiche, recette, base, contenu, motif }.
 * La base classe la modification : publiée tout de suite, ou en attente de relecture (tout le
 * bloc). Ce qui touche à la santé prévient les relecteurs sur Discord. Si la fiche a changé depuis le début, on renvoie la version publiée pour la fusion.
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { z } from "zod";
import { getPathname } from "@/i18n/navigation";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  refusDeGestion,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";
import { ouvrirFil } from "@/lib/contribuer/discord";
import {
  ADRESSE_FICHE,
  ficheEnBase,
  fichesPubliees,
  problemesDeFiche,
} from "@/lib/contribuer/fiches";
import { messagePropositionUrgente } from "@/lib/domain/signalement";

const schema = z.strictObject({
  fiche: z.string().regex(ADRESSE_FICHE),
  recette: z.uuid(),
  base: z.uuid(),
  contenu: z.record(z.string(), z.unknown()),
  motif: z.string().trim().min(5).max(500),
});

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const texte = await requete.text();
  if (texte.length > 200_000) return reponse({ erreur: "format" }, 413);
  let d: z.infer<typeof schema>;
  try {
    const lu = schema.safeParse(JSON.parse(texte));
    if (!lu.success) {
      const motif = lu.error.issues.some((i) => i.path[0] === "motif");
      return reponse({ erreur: motif ? "motif" : "format" }, 400);
    }
    d = lu.data;
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  const problemes = problemesDeFiche(d.contenu);
  if (problemes.length) return reponse({ erreur: "fiche", problemes: problemes.slice(0, 10) }, 400);

  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const sources = d.contenu.sources;
    const { data, error } = await client
      .rpc("proposer_modification", {
        p_recette: d.recette,
        p_base: d.base,
        p_contenu: d.contenu,
        p_sources: sources,
        p_motif: d.motif,
      })
      .single();
    if (error) {
      if (error.code === "40001") {
        const actuelle = await ficheEnBase(client, d.fiche);
        return reponse({ erreur: "conflit", actuelle }, 409);
      }
      const refuse = refusDeGestion(error);
      if (refuse) return refuse;
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      if (error.code === "42501") return reponse({ erreur: "regles" }, 403);
      if (error.code === "22023") return reponse({ erreur: "refuse", detail: error.message }, 400);
      if (error.code === "P0002") return reponse({ erreur: "introuvable" }, 404);
      throw new Error(`proposer : ${error.code ?? ""} ${error.message}`);
    }
    const r = data as {
      proposal_id: string;
      status: "pending" | "published";
      categories: string[];
      alerts: { code: string; detail: string }[];
    };
    if (r.status === "published") fichesPubliees();
    else if (r.categories.includes("securite") || r.alerts.length > 0) {
      after(async () => {
        try {
          const chemin = getPathname({ locale: "fr", href: "/relecture" });
          const boite = new URL(chemin, requete.url).href;
          const { titre, contenu } = messagePropositionUrgente(d.fiche, r.alerts, boite);
          await ouvrirFil(titre, contenu);
        } catch (e) {
          captureException(e);
        }
      });
    }
    return reponse({ statut: r.status, categories: r.categories, alertes: r.alerts });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
