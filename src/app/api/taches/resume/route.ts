/**
 * Résumé du jour pour les relecteurs (planche « À faire ») : un seul message Discord par jour, avec
 * des nombres seulement. Appelé une fois par jour par Vercel (`crons` de vercel.json), avec la clé
 * CRON_SECRET. Personne n'attend : rien ne part. Les urgences, elles, partent tout de suite.
 */
import { captureException } from "@sentry/nextjs";
import { getPathname } from "@/i18n/navigation";
import { clientSupabase, CompteIndisponible, reponse } from "@/lib/compte/serveur";
import { ouvrirFil } from "@/lib/contribuer/discord";
import { appelPlanifie } from "@/lib/contribuer/taches";
import { messageResume, type Resume } from "@/lib/domain/signalement";

export const dynamic = "force-dynamic";

export async function GET(requete: Request) {
  if (!appelPlanifie(requete)) return reponse({ erreur: "cle" }, 401);
  try {
    const client = await clientSupabase();
    const { data, error } = await client.rpc("resume_relecture").single();
    if (error) throw new Error(`résumé : ${error.code ?? ""} ${error.message}`);
    const boite = new URL(getPathname({ locale: "fr", href: "/relecture" }), requete.url).href;
    const message = messageResume(data as Resume, boite, new Date());
    if (message) await ouvrirFil(message.titre, message.contenu);
    return reponse({ envoye: message !== null });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
