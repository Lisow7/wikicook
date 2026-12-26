/**
 * « Ma participation » (planche J5, B2) : GET des signalements et des recettes demandées par la
 * personne, avec ou sans compte (session anonyme créée au premier envoi). Jamais mis en cache.
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse } from "@/lib/compte/serveur";
import { leLexique } from "@/lib/data/lexique";
import type { MaDemande } from "@/lib/domain/demandes";
import type { MaMesure } from "@/lib/domain/gestion";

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

/** Ses refus : ce qu'elle a répondu, et ce qu'elle peut encore contester. */
interface Recours {
  genre: "proposition" | "signalement";
  id: string;
  numero: number | null;
  contestation: string | null;
  contestable: boolean;
}

/** Fonction pas encore en base : le site peut être publié avant la mise à jour de la base. */
const PAS_ENCORE_EN_BASE = "PGRST202";

/** Un signalement sur un mot du lexique porte son nom, dans les deux langues. */
function nomDuMot(cible: string) {
  const slug = /^mot:([a-z0-9-]+)$/.exec(cible)?.[1];
  if (!slug) return {};
  const nom = (langue: "fr" | "en") =>
    leLexique(langue).entrees.find((e) => e.slug === slug)?.nom ?? slug;
  return { mot: { fr: nom("fr"), en: nom("en") } };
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
    const { data: refus, error: panne } = await client.rpc("mes_recours");
    if (panne && panne.code !== PAS_ENCORE_EN_BASE)
      captureException(new Error(`recours : ${panne.code ?? ""} ${panne.message}`));
    const recours = (refus ?? []) as Recours[];
    const { data: demandes, error: sansDemandes } = await client.rpc("mes_demandes");
    if (sansDemandes && sansDemandes.code !== PAS_ENCORE_EN_BASE)
      captureException(new Error(`demandes : ${sansDemandes.code ?? ""} ${sansDemandes.message}`));
    // Une décision de l'administrateur vise un compte : une session sans compte n'en a pas.
    const { data: mesures, error: sansMesures } = lu.user.is_anonymous
      ? { data: [], error: null }
      : await client.rpc("mes_mesures");
    if (sansMesures && sansMesures.code !== PAS_ENCORE_EN_BASE)
      captureException(new Error(`mesures : ${sansMesures.code ?? ""} ${sansMesures.message}`));
    const suite = (trouve: (r: Recours) => boolean) => {
      const r = recours.find(trouve);
      return r
        ? { recours: { id: r.id, texte: r.contestation, contestable: r.contestable } }
        : undefined;
    };
    return reponse({
      code: lignes[0]?.code ?? null,
      compte: !lu.user.is_anonymous,
      relecteur: role === "reviewer" || role === "admin",
      propositions: ((propositions.data ?? []) as { id: string }[]).map((p) => ({
        ...p,
        ...suite((r) => r.genre === "proposition" && r.id === p.id),
      })),
      demandes: (demandes ?? []) as MaDemande[],
      mesures: (mesures ?? []) as MaMesure[],
      signalements: lignes.map((l) => {
        const { code, ...reste } = l;
        void code;
        return {
          ...reste,
          ...nomDuMot(reste.cible),
          ...suite((r) => r.genre === "signalement" && r.numero === l.numero),
        };
      }),
    });
  } catch (e) {
    if (e instanceof CompteIndisponible) return reponse({ code: null, signalements: [] });
    captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
