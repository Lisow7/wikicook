/**
 * Comptes inactifs (planche « Mon compte ») : une fois par jour, prévenir par e-mail les comptes que
 * la purge supprimera dans 30 jours. La base ne donne des adresses qu'avec la clé CRON_SECRET, et la
 * purge ne touche qu'un compte noté « prévenu » : un e-mail qui ne part pas repousse la suppression.
 */
import { captureException } from "@sentry/nextjs";
import { envoyerSecurite } from "@/lib/avis/envoyerSecurite";
import {
  ABSENTE,
  clientSupabase,
  CompteIndisponible,
  erreurBase,
  reponse,
} from "@/lib/compte/serveur";
import { appelPlanifie } from "@/lib/contribuer/taches";

export const dynamic = "force-dynamic";

type Inactif = { id: string; email: string; langue: string; avant_le: string };

export async function GET(requete: Request) {
  if (!appelPlanifie(requete)) return reponse({ erreur: "cle" }, 401);
  const cle = process.env.CRON_SECRET?.trim();
  try {
    const client = await clientSupabase();
    const { data, error } = await client.rpc("inactifs_a_prevenir", { p_cle: cle });
    // La base n'a pas encore cette fonction : personne à prévenir.
    if (error?.code === ABSENTE) return reponse({ prevenus: 0 });
    if (error) throw erreurBase("inactifs", error);
    let prevenus = 0;
    for (const c of data as Inactif[]) {
      const langue = c.langue === "en" ? "en" : "fr";
      const cleEnvoi = `inactif-${c.id}-${c.avant_le}`;
      const parti = await envoyerSecurite(
        c.email,
        "compteInactif",
        langue,
        cleEnvoi,
        new Date(c.avant_le),
      );
      if (!parti) continue;
      const note = await client.rpc("inactif_prevenu", { p_cle: cle, p_id: c.id });
      if (note.error) throw erreurBase("inactif prévenu", note.error);
      prevenus++;
    }
    return reponse({ prevenus });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
