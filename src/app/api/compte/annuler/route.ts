/**
 * « Annuler, rester sans compte » après Google ou Discord, avant la case 15 ans :
 * la connexion a créé un utilisateur chez Supabase ; on le supprime aussitôt (CA8.4).
 * Refusé si le compte est déjà créé (profil) : il faut passer par « Supprimer mon compte ».
 */
import { captureException } from "@sentry/nextjs";
import {
  clientSupabase,
  CompteIndisponible,
  erreurBase,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ ok: true });
    const { data: profil, error: illisible } = await client
      .from("profiles")
      .select("id")
      .eq("id", moi.id)
      .maybeSingle();
    // La suppression est définitive : au moindre doute sur le profil, on ne supprime rien.
    if (illisible) throw erreurBase("annuler, profil", illisible);
    if (profil) return reponse({ erreur: "compte-cree" }, 409);
    const { error } = await client.rpc("supprimer_mon_compte");
    if (error) throw new Error(`annuler : ${error.code ?? ""} ${error.message}`);
    await client.auth.signOut({ scope: "local" });
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
