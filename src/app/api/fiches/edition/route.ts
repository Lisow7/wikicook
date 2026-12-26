/**
 * Ouvrir l'éditeur (planche J5 C1-C2, F1) : GET ?fiche=<région>/<slug>.
 * L'état du compte (connecté, profil, règles acceptées, compte récent) et la version courante
 * de la fiche, lue en base à l'instant (jamais en cache).
 */
import { captureException } from "@sentry/nextjs";
import {
  clientSupabase,
  CompteIndisponible,
  reponse,
  utilisateur,
  type Client,
} from "@/lib/compte/serveur";
import { ficheEnBase } from "@/lib/contribuer/fiches";
import { suspensionEnCours, type MaMesure } from "@/lib/domain/gestion";

/** Pourquoi l'éditeur n'ouvre pas : compte suspendu, ou pause pour tous (sauf l'administrateur). */
async function ferme(client: Client, admin: boolean) {
  if (admin) return null;
  const [mesures, site] = await Promise.all([
    client.rpc("mes_mesures"),
    client.rpc("etat_du_site"),
  ]);
  // Sans ces fonctions en base, rien n'est fermé ; et la base refusera de toute façon l'envoi.
  const suspension = suspensionEnCours((mesures.data ?? []) as MaMesure[], new Date());
  if (suspension) return { pourquoi: "suspendu", fin: suspension.fin };
  const etat = (site.data as { contributions?: string }[] | null)?.[0]?.contributions;
  return etat === "paused" ? { pourquoi: "pause", fin: null } : null;
}

export async function GET(requete: Request) {
  const adresse = new URL(requete.url).searchParams.get("fiche") ?? "";
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    let compte = { connecte: false, profil: false, regles: false, nouveau: false };
    let admin = false;
    if (moi) {
      const { data, error } = await client
        .from("profiles")
        .select("regles_ok_le, created_at, role")
        .eq("id", moi.id)
        .maybeSingle();
      // Une base qui ne répond pas n'est pas un compte absent : sinon l'éditeur demande de se connecter.
      if (error) throw error;
      const p = data as { regles_ok_le: string | null; created_at: string; role: string } | null;
      admin = p?.role === "admin";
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
    return reponse({ compte, ferme: moi ? await ferme(client, admin) : null, ...fiche });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
