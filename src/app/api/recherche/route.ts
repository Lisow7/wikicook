/**
 * Suggestions pendant la frappe (planche J3, A2) et choix des ingrédients d'« avec ce que j'ai ».
 * GET /api/recherche?q=cilan&genre=ingredient&langue=fr
 * Réponse publique et identique pour tous : mise en cache 5 min par le CDN, ce qui ménage la base.
 */
import { captureException } from "@sentry/nextjs";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { estGenre, nettoyer, RechercheIndisponible } from "@/lib/data/recherche";
import { chercher } from "@/lib/data/resultats";
import { aEviter } from "@/lib/domain/recherche";
import { lienResultat } from "@/lib/recherche/liens";

export async function GET(requete: Request) {
  const params = new URL(requete.url).searchParams;
  const q = nettoyer(params.get("q"));
  const genre = params.get("genre");
  const langueDemandee = params.get("langue");
  const langue: Locale = (routing.locales as readonly string[]).includes(langueDemandee ?? "")
    ? (langueDemandee as Locale)
    : routing.defaultLocale;

  try {
    // « sans gluten » : la page de recherche répond mieux qu'une liste d'ingrédients.
    const resultats = aEviter(q)
      ? []
      : await chercher(q, estGenre(genre) ? genre : null, 5, langue);
    const suggestions = resultats.slice(0, 6).map((r) => {
      // getPathname ne garde pas l'ancre (#remplacer) : on la remet à la main.
      const { hash, ...lien } = { hash: undefined, ...lienResultat(r, langue) };
      return {
        genre: r.genre,
        slug: r.slug,
        titre: r.titre,
        sousTitre: r.sous_titre,
        nomTrouve: r.nom_trouve,
        total: r.total,
        href: getPathname({ locale: langue, href: lien }) + (hash ? `#${hash}` : ""),
      };
    });
    return Response.json(suggestions, {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=3600" },
    });
  } catch (e) {
    if (!(e instanceof RechercheIndisponible)) captureException(e);
    else console.error(e.message);
    const raison = e instanceof RechercheIndisponible ? e.raison : "erreur interne";
    return Response.json(
      { erreur: "indisponible", raison },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
