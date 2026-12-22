/**
 * Retour de Google : vérifie l'état, échange le code contre le jeton d'identité (secret côté
 * serveur), ouvre la session Supabase avec ce jeton et son nonce, puis même suite que les autres
 * connexions (bienvenue la première fois, sinon la page demandée ou le carnet).
 */
import { cookies } from "next/headers";
import { getPathname } from "@/i18n/navigation";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { COOKIE, configGoogle, echangerCode, lireAller, memeEtat } from "@/lib/compte/google";
import { clientSupabase } from "@/lib/compte/serveur";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const magasin = await cookies();
  const aller = lireAller(magasin.get(COOKIE)?.value);
  // Un aller ne sert qu'une fois.
  magasin.delete({ name: COOKIE, path: "/api/compte/google" });
  const langue = aller?.langue ?? "fr";
  const vers = (chemin: string) => Response.redirect(new URL(chemin, url.origin), 303);
  const echec = `${getPathname({ locale: langue, href: "/connexion" })}#erreur`;
  const config = configGoogle(url.origin);
  const code = url.searchParams.get("code");
  const etat = url.searchParams.get("state") ?? "";
  if (!config || !aller || !code || !memeEtat(etat, aller.etat)) return vers(echec);
  try {
    const jeton = await echangerCode(config, url.origin, code, aller.verificateur);
    if (!jeton) return vers(echec);
    const client = await clientSupabase();
    const { error } = await client.auth.signInWithIdToken({
      provider: "google",
      token: jeton,
      nonce: aller.nonce,
    });
    const destination = error ? null : await destinationApresConnexion(client, langue, aller.suite);
    return vers(destination ?? echec);
  } catch {
    return vers(echec);
  }
}
