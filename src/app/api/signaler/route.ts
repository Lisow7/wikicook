/**
 * Signaler (SPEC F10, planche J5 A et B) : POST du formulaire, avec ou sans compte.
 *
 * Sans session : une session anonyme est ouverte, et c'est Supabase qui vérifie le jeton
 * anti-robot Turnstile (captcha des connexions anonymes). Avec une session (compte ou anonyme
 * déjà créé) : nous vérifions le jeton auprès de Cloudflare. Un jeton ne sert qu'une fois.
 * La base fait le reste : limite de 5 signalements par heure, contrôles, bandeau allergène.
 * Un allergène ou un contenu illicite ouvre un fil Discord après la réponse ; s'il échoue, rien
 * n'est perdu. Le reste attend le résumé du jour (/api/taches/resume), s'il est branché.
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { getPathname } from "@/i18n/navigation";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  refusDeGestion,
  reponse,
} from "@/lib/compte/serveur";
import { regionParId } from "@/lib/contenu/regions";
import { ouvrirFil } from "@/lib/contribuer/discord";
import { fichesPubliees } from "@/lib/contribuer/fiches";
import { schemaSignalement, type Signalement } from "@/lib/contribuer/schemas";
import { resumeBranche } from "@/lib/contribuer/taches";
import { verifierTurnstile } from "@/lib/contribuer/turnstile";
import { estUrgent, messageDiscord } from "@/lib/domain/signalement";

const TAILLE_MAX = 16_000;

function ipDe(requete: Request): string | null {
  const ip = requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return ip && ip.length <= 45 ? ip : null;
}

async function lire(requete: Request): Promise<Signalement | null> {
  const taille = Number(requete.headers.get("content-length") ?? "0");
  if (taille > TAILLE_MAX) return null;
  const texte = await requete.text();
  if (texte.length > TAILLE_MAX) return null;
  try {
    const lu = schemaSignalement.safeParse(JSON.parse(texte));
    return lu.success ? lu.data : null;
  } catch {
    return null;
  }
}

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const s = await lire(requete);
  if (!s) return reponse({ erreur: "format" }, 400);
  // Pot de miel rempli : on répond comme si de rien n'était, sans rien enregistrer.
  if (s.site) return reponse({ erreur: "format" }, 400);

  try {
    const client = await clientSupabase();
    const { data: lu } = await client.auth.getUser();
    if (!lu.user) {
      const { error } = await client.auth.signInAnonymously({
        options: { captchaToken: s.jeton },
      });
      if (error)
        return reponse(
          { erreur: error.status === 429 ? "trop" : "robot" },
          error.status === 429 ? 429 : 403,
        );
    } else if (!(await verifierTurnstile(s.jeton, ipDe(requete)))) {
      return reponse({ erreur: "robot" }, 403);
    }

    let recette: string | null = null;
    if (s.fiche) {
      const [region, slug] = s.fiche.split("/");
      const { data } = await client
        .from("recipes")
        .select("id")
        .eq("region_id", region)
        .eq("slug", slug)
        .maybeSingle();
      recette = (data as { id: string } | null)?.id ?? null;
    }

    const erreur = s.genre === "error";
    const { data, error } = await client
      .rpc("signaler", {
        p_genre: s.genre,
        p_recette: recette,
        p_cible: s.cible,
        p_type: s.type,
        p_ecrit: erreur ? s.ecrit : null,
        p_juste: erreur ? s.juste : null,
        p_comment: erreur ? s.comment : [],
        p_explication: erreur ? null : s.explication,
        p_nom: erreur ? null : s.nom,
        p_email: erreur ? null : s.email,
        p_bonne_foi: !erreur,
      })
      .single();
    if (error) {
      const refuse = refusDeGestion(error);
      if (refuse) return refuse;
      if (error.code === "54001") return reponse({ erreur: "trop" }, 429);
      if (error.code === "42501") return reponse({ erreur: "connexion" }, 401);
      throw new Error(`signaler : ${error.code ?? ""} ${error.message}`);
    }
    const cree = data as { id: string; number: number; code: string };
    // Allergène signalé sur une fiche : le bandeau d'avertissement apparaît tout de suite (F4).
    if (s.genre === "error" && s.type === "allergene" && s.fiche) fichesPubliees();

    after(async () => {
      if (!estUrgent(s.genre, s.type) && resumeBranche()) return;
      try {
        const region = s.fiche ? regionParId(s.fiche.split("/")[0] ?? "") : undefined;
        const adresse =
          region && s.fiche
            ? new URL(
                getPathname({
                  locale: s.langue,
                  href: {
                    pathname: "/recettes/[region]/[slug]",
                    params: { region: region[s.langue].slug, slug: s.fiche.split("/")[1] ?? "" },
                  },
                }),
                requete.url,
              ).href
            : null;
        const { titre, contenu } = messageDiscord({
          genre: s.genre,
          numero: cree.number,
          code: cree.code,
          fiche: s.fiche ?? null,
          adresse,
          cible: s.cible,
          type: s.type,
          ...(s.genre === "error"
            ? { ecrit: s.ecrit, juste: s.juste, comment: s.comment }
            : { explication: s.explication }),
        });
        const fil = await ouvrirFil(titre, contenu);
        if (fil) await client.rpc("lier_fil_discord", { p_signalement: cree.id, p_fil: fil });
      } catch (e) {
        captureException(e);
      }
    });

    return reponse({ numero: cree.number, code: cree.code, le: new Date().toISOString() });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
