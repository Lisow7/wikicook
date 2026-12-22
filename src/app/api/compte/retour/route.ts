/**
 * Retour de Google ou Discord : échange le code contre une session (cookies), puis
 * première fois → « Créer votre compte » (case 15 ans) ; sinon → la page demandée (suite) ou le
 * carnet, qui se synchronise.
 */
import { getPathname } from "@/i18n/navigation";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { clientSupabase, langueDe } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const langue = langueDe(url.searchParams.get("langue"));
  const aller = (chemin: string) => Response.redirect(new URL(chemin, url.origin), 303);
  const echec = `${getPathname({ locale: langue, href: "/connexion" })}#erreur`;
  const code = url.searchParams.get("code");
  const suite = suiteValide(url.searchParams.get("suite"));
  if (!code) return aller(echec);
  try {
    const client = await clientSupabase();
    const { error } = await client.auth.exchangeCodeForSession(code);
    const destination = error ? null : await destinationApresConnexion(client, langue, suite);
    return aller(destination ?? echec);
  } catch {
    return aller(echec);
  }
}
