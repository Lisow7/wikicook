/**
 * Retour de Google ou Discord : échange le code contre une session (cookies), puis
 * première fois → « Créer votre compte » (case 15 ans) ; sinon → la page demandée (suite) ou le
 * carnet, qui se synchronise. Avec `ajout=1`, la personne vient d'ajouter Google ou Discord à son
 * compte : retour sur « Se connecter avec ».
 */
import { getPathname } from "@/i18n/navigation";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { DEJA_PRISE, pageConnexions } from "@/lib/compte/relier";
import { clientSupabase, langueDe } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const langue = langueDe(url.searchParams.get("langue"));
  const aller = (chemin: string) => Response.redirect(new URL(chemin, url.origin), 303);
  const ajout = url.searchParams.get("ajout") === "1";
  const echec = ajout
    ? pageConnexions(langue, "echec")
    : `${getPathname({ locale: langue, href: "/connexion" })}#erreur`;
  const code = url.searchParams.get("code");
  const suite = suiteValide(url.searchParams.get("suite"));
  if (ajout && url.searchParams.get("error_code") === DEJA_PRISE) {
    return aller(pageConnexions(langue, "deja-prise"));
  }
  if (!code) return aller(echec);
  try {
    const client = await clientSupabase();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (ajout) return aller(error ? echec : pageConnexions(langue, "ajoutee"));
    const destination = error ? null : await destinationApresConnexion(client, langue, suite);
    return aller(destination ?? echec);
  } catch {
    return aller(echec);
  }
}
