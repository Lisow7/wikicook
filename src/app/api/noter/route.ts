/**
 * Noter une fiche en fin de recette (CA3.6, planche J5 E3) : POST { fiche, etoiles, motifs, jeton }.
 * Sans compte, une session anonyme est créée ici (anti-robot Turnstile, vérifié par Supabase).
 * Une note par personne et par fiche, modifiable ; 20 par jour au plus (en base).
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import { clientSupabase, CompteIndisponible, origineRefusee, reponse } from "@/lib/compte/serveur";
import { ADRESSE_FICHE } from "@/lib/contribuer/fiches";
import { MOTIFS_NOTE } from "@/lib/domain/note";

const schema = z.strictObject({
  fiche: z.string().regex(ADRESSE_FICHE),
  etoiles: z.int().min(1).max(5),
  motifs: z.array(z.enum(MOTIFS_NOTE)).max(6).default([]),
  jeton: z.string().max(2048).default(""),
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
    const { data: lu } = await client.auth.getUser();
    if (!lu.user) {
      const { error } = await client.auth.signInAnonymously({
        options: { captchaToken: d.jeton },
      });
      if (error)
        return reponse(
          { erreur: error.status === 429 ? "trop" : "robot" },
          error.status === 429 ? 429 : 403,
        );
    }
    const [region, slug] = d.fiche.split("/");
    const { data: rec } = await client
      .from("recipes")
      .select("id")
      .eq("region_id", region)
      .eq("slug", slug)
      .maybeSingle();
    const recette = (rec as { id: string } | null)?.id;
    if (!recette) return reponse({ erreur: "introuvable" }, 404);
    const { error } = await client.rpc("noter", {
      p_recette: recette,
      p_etoiles: d.etoiles,
      p_motifs: [...new Set(d.motifs)],
    });
    if (error) {
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      throw new Error(`noter : ${error.code ?? ""} ${error.message}`);
    }
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
