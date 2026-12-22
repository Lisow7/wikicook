/**
 * Supprimer mon compte (CA8.3, planche J4 D4) : POST { confirmation: true }.
 * Immédiat et définitif (choix de Lisow) : profil et carnet synchronisé partent avec le compte.
 */
import { captureException } from "@sentry/nextjs";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  let confirme = false;
  try {
    confirme = ((await requete.json()) as { confirmation?: unknown } | null)?.confirmation === true;
  } catch {
    // Corps illisible : pas de confirmation.
  }
  if (!confirme) return reponse({ erreur: "confirmation" }, 400);
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    const { error } = await client.rpc("supprimer_mon_compte");
    if (error) throw new Error(`supprimer : ${error.code ?? ""} ${error.message}`);
    await client.auth.signOut({ scope: "local" });
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
