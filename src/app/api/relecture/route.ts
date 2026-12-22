/**
 * Espace relecteur (planche J5 D1-D4) : GET de la file (propositions et signalements) et du
 * bilan du jour. Réservé aux relecteurs, vérifié en base. Jamais mis en cache.
 * Chaque proposition est envoyée avec ses changements élément par élément, pas les fiches entières.
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";
import { changements, type FicheJson } from "@/lib/domain/edition";

interface Proposition {
  id: string;
  recette: string;
  region: string;
  slug: string;
  titre: string;
  auteur: string;
  auteur_n: number;
  motif: string;
  categories: string[];
  alertes: { code: string; detail: string }[];
  urgence: number;
  statut: string;
  cree_le: string;
  avant: FicheJson;
  apres: FicheJson;
  a_jour: boolean;
  a_moi: boolean;
}

export async function GET() {
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const [p, s, b] = await Promise.all([
      client.rpc("file_relecture"),
      client.rpc("signalements_relecture"),
      client.rpc("bilan_relecture").single(),
    ]);
    if (p.error?.code === "42501") return reponse({ erreur: "role" }, 403);
    const erreur = p.error ?? s.error ?? b.error;
    if (erreur) throw new Error(`relecture : ${erreur.code ?? ""} ${erreur.message}`);
    const propositions = ((p.data ?? []) as Proposition[]).map(({ avant, apres, ...reste }) => ({
      ...reste,
      changements: changements(avant, apres),
    }));
    return reponse({ propositions, signalements: s.data ?? [], bilan: b.data });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
