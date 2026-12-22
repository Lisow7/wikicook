/**
 * « Ma participation » (planche J5, B2) : GET des signalements de la personne, avec ou sans
 * compte (session anonyme créée au premier signalement). Jamais mis en cache.
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse } from "@/lib/compte/serveur";

interface Ligne {
  numero: number;
  genre: "error" | "illegal";
  region: string | null;
  slug: string | null;
  titre: string | null;
  cible: string;
  type: string;
  statut: string;
  reponse: string | null;
  cree_le: string;
  maj_le: string;
  code: string;
}

export async function GET() {
  try {
    const client = await clientSupabase();
    const { data: lu } = await client.auth.getUser();
    if (!lu.user) return reponse({ code: null, signalements: [] });
    const { data, error } = await client.rpc("mes_signalements");
    if (error) throw new Error(`participation : ${error.code ?? ""} ${error.message}`);
    const lignes = (data ?? []) as Ligne[];
    // Relecteur ou admin : un lien vers l'espace relecteur (le droit est revérifié là-bas).
    const { data: profil } = lu.user.is_anonymous
      ? { data: null }
      : await client.from("profiles").select("role").eq("id", lu.user.id).maybeSingle();
    const role = (profil as { role?: string } | null)?.role;
    // Ses propositions de modification (onglet Contributions), pour un vrai compte seulement.
    const propositions = lu.user.is_anonymous ? { data: [] } : await client.rpc("mes_propositions");
    return reponse({
      code: lignes[0]?.code ?? null,
      compte: !lu.user.is_anonymous,
      relecteur: role === "reviewer" || role === "admin",
      propositions: propositions.data ?? [],
      signalements: lignes.map((l) => {
        const { code, ...reste } = l;
        void code;
        return reste;
      }),
    });
  } catch (e) {
    if (e instanceof CompteIndisponible) return reponse({ code: null, signalements: [] });
    captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
