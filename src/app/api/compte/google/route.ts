/**
 * Départ de la connexion Google par notre route : GET /api/compte/google?langue=fr(&suite=/fr/…).
 * Prépare l'aller (état, nonce, PKCE) dans un cookie HttpOnly, puis redirige vers Google.
 */
import { cookies } from "next/headers";
import { getPathname } from "@/i18n/navigation";
import { configGoogle, cookieAller, nouvelAller, urlGoogle } from "@/lib/compte/google";
import { clientSupabase, langueDe } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";
import { preparerRattachement } from "@/lib/contribuer/rattacher";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const langue = langueDe(url.searchParams.get("langue"));
  const suite = suiteValide(url.searchParams.get("suite"));
  const echec = new URL(
    `${getPathname({ locale: langue, href: "/connexion" })}#erreur`,
    url.origin,
  );
  const config = configGoogle(url.origin);
  if (!config) return Response.redirect(echec, 303);
  try {
    // Signalé sans compte sur cet appareil ? Le compte reprendra ces signalements (au mieux :
    // une base qui ne répond pas ne bloque pas le départ, le retour le dira).
    await clientSupabase()
      .then(preparerRattachement)
      .catch(() => undefined);
    const aller = nouvelAller(langue, suite);
    const { name, value, options } = cookieAller(aller, url.protocol === "https:");
    (await cookies()).set(name, value, options);
    return Response.redirect(await urlGoogle(config, url.origin, aller), 303);
  } catch {
    return Response.redirect(echec, 303);
  }
}
