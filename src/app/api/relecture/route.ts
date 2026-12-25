/**
 * Boîte « À faire » (planche du même nom) : GET de tout ce qui attend un relecteur, en un seul
 * appel : propositions, signalements, recettes demandées, fiches à vérifier, corrections publiées
 * sans relecture.
 * Réservé aux relecteurs, vérifié en base. Jamais mis en cache.
 * Les fiches ne sont pas envoyées entières : seulement leurs changements, élément par élément.
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";
import { changements, type FicheJson } from "@/lib/domain/edition";

interface Comparable {
  id?: string;
  avant: FicheJson;
  apres: FicheJson;
}

function comparer(lignes: unknown) {
  return ((lignes ?? []) as Comparable[]).map(({ avant, apres, ...reste }) => ({
    ...reste,
    changements: changements(avant, apres),
  }));
}

/** Fonction pas encore en base : le site peut être publié avant la mise à jour de la base. */
const PAS_ENCORE_EN_BASE = "PGRST202";

export async function GET() {
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const [p, s, f, d, c, v, n] = await Promise.all([
      client.rpc("file_relecture"),
      client.rpc("signalements_relecture"),
      client.rpc("fiches_a_verifier"),
      client.rpc("publiees_sans_relecture"),
      client.rpc("contestations"),
      client.rpc("demandes_relecture"),
      client.from("recipes").select("id", { count: "exact", head: true }),
    ]);
    if (p.error?.code === "42501") return reponse({ erreur: "role" }, 403);
    const recentes = [d.error, c.error, v.error].find((e) => e && e.code !== PAS_ENCORE_EN_BASE);
    const erreur = p.error ?? s.error ?? f.error ?? recentes ?? n.error;
    if (erreur) throw new Error(`relecture : ${erreur.code ?? ""} ${erreur.message}`);
    const contestations = new Map(
      ((c.data ?? []) as { id: string }[]).map(({ id, ...contestation }) => [id, contestation]),
    );
    const avecContestation = <T extends { id?: string }>(lignes: T[]) =>
      lignes.map((l) => {
        const contestation = contestations.get(l.id ?? "");
        return contestation ? { ...l, contestation } : l;
      });
    const fiches = (f.data ?? []) as unknown[];
    return reponse({
      propositions: avecContestation(comparer(p.data)),
      signalements: avecContestation((s.data ?? []) as { id: string }[]),
      fiches,
      total: Math.max(n.count ?? 0, fiches.length),
      directes: comparer(d.data),
      demandes: v.data ?? [],
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
