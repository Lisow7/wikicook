/**
 * Retour de Google : vérifie l'état, échange le code contre le jeton d'identité (secret côté
 * serveur), ouvre la session Supabase avec ce jeton et son nonce, puis même suite que les autres
 * connexions (bienvenue la première fois, sinon la page demandée ou le carnet).
 * « Ajouter Google » à un compte ouvert suit le même chemin, et revient sur « Se connecter avec ».
 */
import { cookies } from "next/headers";
import { getPathname } from "@/i18n/navigation";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { COOKIE, configGoogle, echangerCode, lireAller, memeEtat } from "@/lib/compte/google";
import { DEJA_PRISE, pageConnexions } from "@/lib/compte/relier";
import { clientSupabase, utilisateur } from "@/lib/compte/serveur";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const magasin = await cookies();
  const aller = lireAller(magasin.get(COOKIE)?.value);
  // Un aller ne sert qu'une fois.
  magasin.delete({ name: COOKIE, path: "/api/compte/google" });
  const langue = aller?.langue ?? "fr";
  const vers = (chemin: string) => Response.redirect(new URL(chemin, url.origin), 303);
  const echec = aller?.ajout
    ? pageConnexions(langue, "echec")
    : `${getPathname({ locale: langue, href: "/connexion" })}#erreur`;
  const config = configGoogle(url.origin);
  const code = url.searchParams.get("code");
  const etat = url.searchParams.get("state") ?? "";
  if (!config || !aller || !code || !memeEtat(etat, aller.etat)) return vers(echec);
  try {
    const jeton = await echangerCode(config, url.origin, code, aller.verificateur);
    if (!jeton) return vers(echec);
    const client = await clientSupabase();
    const identite = { provider: "google", token: jeton, nonce: aller.nonce } as const;
    if (aller.ajout) {
      // Session fermée entre-temps : ne pas ouvrir un second compte à la place.
      if (!(await utilisateur(client))) return vers(echec);
      const { error } = await client.auth.linkIdentity(identite);
      if (error?.code === DEJA_PRISE) return vers(pageConnexions(langue, "deja-prise"));
      return vers(error ? echec : pageConnexions(langue, "ajoutee"));
    }
    const { error } = await client.auth.signInWithIdToken(identite);
    const destination = error ? null : await destinationApresConnexion(client, langue, aller.suite);
    return vers(destination ?? echec);
  } catch {
    return vers(echec);
  }
}
