/** Mes données, partie compte (CA8.3) : tout ce que la base garde sur la personne connectée. */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";

export async function GET() {
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    const [profil, carnet] = await Promise.all([
      client
        .from("profiles")
        .select("pseudo, langue, role, age_ok_le, created_at")
        .eq("id", moi.id)
        .maybeSingle(),
      client.from("user_items").select("cle, v, t, updated_at").eq("user_id", moi.id),
    ]);
    if (profil.error || carnet.error) throw new Error("lecture des données du compte");
    return reponse({
      compte: {
        id: moi.id,
        email: moi.email ?? null,
        fournisseurs: moi.app_metadata.providers ?? [moi.app_metadata.provider].filter(Boolean),
        cree_le: moi.created_at,
        derniere_connexion: moi.last_sign_in_at ?? null,
      },
      profil: profil.data,
      carnet: carnet.data,
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
