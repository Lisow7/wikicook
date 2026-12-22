/**
 * Sonde de disponibilité (SPEC § 9.4) : GET /api/sante, appelée toutes les 5 minutes par
 * UptimeRobot, qui prévient sur Discord quand la réponse n'est plus 200 ou ne contient plus « ok ».
 * Vérifie le site et la base (une vraie recherche, comme un visiteur). Aucune donnée personnelle.
 * Réponse gardée 30 s par le CDN : des appels en rafale ne touchent pas la base.
 */
import { rechercher, RechercheIndisponible } from "@/lib/data/recherche";

const ENTETES = { "Cache-Control": "public, max-age=0, s-maxage=30" };

export async function GET() {
  const debut = Date.now();
  try {
    await rechercher("dal", null, 1);
    return Response.json({ etat: "ok", base: "ok", ms: Date.now() - debut }, { headers: ENTETES });
  } catch (e) {
    // La cause courte aide au diagnostic et ne contient aucun secret (voir RechercheIndisponible).
    const raison = e instanceof RechercheIndisponible ? e.raison : "erreur inattendue";
    return Response.json({ etat: "panne", base: raison }, { status: 503, headers: ENTETES });
  }
}
