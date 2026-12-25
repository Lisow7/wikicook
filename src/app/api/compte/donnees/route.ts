/** Mes données, partie compte (CA8.3) : tout ce que la base garde sur la personne connectée. */
import { ABSENTE, avecCompte, erreurBase, reponse } from "@/lib/compte/serveur";

export function GET(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const { data, error } = await client.rpc("mes_donnees");
    if (!error) return reponse(data);
    if (error.code !== ABSENTE) throw erreurBase("mes données", error);
    // Base pas encore à jour : l'essentiel, et le fichier dit qu'il n'est pas complet.
    const [profil, carnet] = await Promise.all([
      client
        .from("profiles")
        .select("pseudo, langue, role, quinze_ans_le:age_ok_le, cree_le:created_at")
        .eq("id", moi.id)
        .maybeSingle(),
      client.from("user_items").select("cle, v, t, updated_at").eq("user_id", moi.id),
    ]);
    if (profil.error) throw erreurBase("mes données", profil.error);
    if (carnet.error) throw erreurBase("mes données", carnet.error);
    return reponse({
      incomplet: true,
      compte: { id: moi.id, email: moi.email ?? null, cree_le: moi.created_at },
      connexions: (moi.identities ?? []).map((i) => ({ fournisseur: i.provider })),
      profil: profil.data,
      carnet: carnet.data,
    });
  });
}
