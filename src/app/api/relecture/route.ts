/**
 * Boîte « À faire » (planche du même nom) : GET de tout ce qui attend un relecteur, en un seul
 * appel : propositions, signalements, recettes demandées, fiches à vérifier, corrections publiées
 * sans relecture.
 * Réservé aux relecteurs, vérifié en base. Jamais mis en cache.
 * Les fiches ne sont pas envoyées entières : seulement leurs changements, élément par élément.
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";
import { entreeParSlug, fichesAvec } from "@/lib/data/lexique";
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

/** Un signalement sur un mot du lexique dit lequel, et combien de recettes en dépendent. */
async function avecMot<T extends { cible: string }>(s: T) {
  const slug = /^mot:([a-z0-9-]+)$/.exec(s.cible)?.[1];
  const entree = slug ? entreeParSlug(slug, "fr") : undefined;
  if (!entree) return s;
  const recettes = (await fichesAvec(entree.slug, "fr")).length;
  return { ...s, mot: { nom: entree.nom, adresse: `/fr/lexique/${entree.slug}`, recettes } };
}

/** Fonction pas encore en base : le site peut être publié avant la mise à jour de la base. */
const PAS_ENCORE_EN_BASE = "PGRST202";

export async function GET() {
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const [p, s, f, d, c, v, n, m] = await Promise.all([
      client.rpc("file_relecture"),
      client.rpc("signalements_relecture"),
      client.rpc("fiches_a_verifier"),
      client.rpc("publiees_sans_relecture"),
      client.rpc("contestations"),
      client.rpc("demandes_relecture"),
      client.from("recipes").select("id", { count: "exact", head: true }),
      // Refusé à un relecteur (42501) : c'est aussi ce qui dit si « Gestion » se montre.
      client.rpc("recours_mesures"),
    ]);
    if (p.error?.code === "42501") return reponse({ erreur: "role" }, 403);
    const recentes = [d.error, c.error, v.error].find((e) => e && e.code !== PAS_ENCORE_EN_BASE);
    if (m.error && !["42501", PAS_ENCORE_EN_BASE].includes(m.error.code))
      captureException(new Error(`recours : ${m.error.code} ${m.error.message}`));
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
      signalements: await Promise.all(
        avecContestation((s.data ?? []) as { id: string; cible: string }[]).map(avecMot),
      ),
      fiches,
      total: Math.max(n.count ?? 0, fiches.length),
      directes: comparer(d.data),
      demandes: v.data ?? [],
      mesures: m.data ?? [],
      admin: !m.error,
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
