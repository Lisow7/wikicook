/**
 * « Je veux cette recette » (planche « Toutes les recettes ») : POST { nom, pays, langue, jeton }.
 * Sans compte, une session anonyme est ouverte ici (anti-robot Turnstile, vérifié par Supabase).
 * Un plat déjà demandé reçoit une voix de plus ; 10 demandes par jour au plus (en base).
 * Rien n'est affiché avant l'accord d'un relecteur.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  refusDeGestion,
  reponse,
} from "@/lib/compte/serveur";
import { ouvrirSession } from "@/lib/compte/session";
import { LIMITES_DEMANDE, nomValable } from "@/lib/domain/demandes";

const schema = z.strictObject({
  nom: z.string().trim().max(LIMITES_DEMANDE.nom).refine(nomValable),
  pays: z
    .string()
    .trim()
    .max(LIMITES_DEMANDE.pays)
    // Une lettre seule ne dit pas un pays : la demande part sans.
    .transform((v) => (v.length >= LIMITES_DEMANDE.paysMin ? v : null))
    .default(null),
  langue: z.enum(["fr", "en"]).default("fr"),
  jeton: z.string().max(2048).default(""),
  // Pot de miel : un champ caché que seuls les robots remplissent.
  site: z.string().max(0).optional(),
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
    const refus = await ouvrirSession(client, d.jeton);
    if (refus) return reponse({ erreur: refus }, refus === "trop" ? 429 : 403);
    const { data, error } = await client
      .rpc("demander_recette", { p_nom: d.nom, p_pays: d.pays, p_langue: d.langue })
      .single();
    if (error) {
      const refuse = refusDeGestion(error);
      if (refuse) return refuse;
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      if (error.code === "22023" || error.code === "23514")
        return reponse({ erreur: "format" }, 400);
      throw new Error(`demander : ${error.code ?? ""} ${error.message}`);
    }
    const { id, statut, voix } = data as { id: string | null; statut: string; voix: number };
    return reponse({ id, statut, voix });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
