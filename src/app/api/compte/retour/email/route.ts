/**
 * Lien « Me connecter » de l'e-mail (planche J6, A4). Le lien porte une empreinte du code
 * (token_hash), pas le code : il marche sur un autre appareil que celui de la demande, une fois,
 * pendant 15 minutes. Même suite que la connexion Google ou Discord.
 */
import { getPathname } from "@/i18n/navigation";
import { destinationApresConnexion } from "@/lib/compte/destination";
import { clientSupabase, langueDe } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const langue = langueDe(url.searchParams.get("langue"));
  const aller = (chemin: string) => Response.redirect(new URL(chemin, url.origin), 303);
  const echec = `${getPathname({ locale: langue, href: "/connexion" })}#lien-expire`;
  const empreinte = url.searchParams.get("token_hash") ?? "";
  const suite = suiteValide(url.searchParams.get("suite"));
  if (!/^[0-9a-zA-Z_-]{10,200}$/.test(empreinte)) return aller(echec);
  try {
    const client = await clientSupabase();
    const { error } = await client.auth.verifyOtp({ token_hash: empreinte, type: "email" });
    const destination = error ? null : await destinationApresConnexion(client, langue, suite);
    return aller(destination ?? echec);
  } catch {
    return aller(echec);
  }
}
