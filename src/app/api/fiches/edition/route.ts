/**
 * Ouvrir l'éditeur (planche J5 C1-C2, F1) : GET ?fiche=<région>/<slug>.
 * L'état du compte (connecté, profil, règles acceptées, compte récent) et la version courante
 * de la fiche, lue en base à l'instant (jamais en cache).
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";
import { ficheEnBase } from "@/lib/contribuer/fiches";

export async function GET(requete: Request) {
  const adresse = new URL(requete.url).searchParams.get("fiche") ?? "";
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    let compte = { connecte: false, profil: false, regles: false, nouveau: false };
    if (moi) {
      const { data, error } = await client
        .from("profiles")
        .select("regles_ok_le, created_at, role")
        .eq("id", moi.id)
        .maybeSingle();
      // Une base qui ne répond pas n'est pas un compte absent : sinon l'éditeur demande de se connecter.
      if (error) throw error;
      const p = data as { regles_ok_le: string | null; created_at: string; role: string } | null;
      compte = {
        connecte: true,
        profil: p !== null,
        regles: Boolean(p?.regles_ok_le),
        // Relecteurs et admin ne sont jamais « nouveaux » (même règle qu'en base : compte_recent).
        nouveau: p
          ? p.role === "member" && Date.now() - new Date(p.created_at).getTime() < 7 * 86_400_000
          : false,
      };
    }
    const fiche = await ficheEnBase(client, adresse);
    if (!fiche) return reponse({ compte, erreur: "introuvable" }, 404);
    return reponse({ compte, ...fiche });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
