/**
 * Copie publique des fiches (CC BY-SA 4.0) : GET, sans compte. Le texte des versions en ligne, tel
 * que le site l'affiche, sans pseudo ni identifiant : les auteurs se lisent dans l'Historique, dont
 * le lien est donné. Enregistrée chaque semaine par .github/workflows/copie-fiches.yml.
 */
import { getPathname } from "@/i18n/navigation";
import { URL_DU_SITE } from "@/config/site";
import { regionParId } from "@/lib/contenu/regions";
import { fichesDeLaBase } from "@/lib/data/recettes";

export async function GET() {
  // Base injoignable : une erreur, jamais les fiches du dépôt, qui sont plus anciennes.
  const fiches = await fichesDeLaBase();
  if (!fiches?.length) {
    return Response.json(
      { erreur: "indisponible" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    {
      licence: "CC BY-SA 4.0",
      // Le statut est un mot interne ; « vérifiée » se lit à sa date (verifieeLe).
      fiches: fiches.flatMap(({ statut: _statut, ...fiche }) => {
        void _statut;
        const region = regionParId(fiche.region);
        if (!region) return [];
        const params = { region: region[fiche.langue].slug, slug: fiche.slug };
        const lien = (pathname: "/recettes/[region]/[slug]" | "/historique/[region]/[slug]") =>
          URL_DU_SITE + getPathname({ locale: fiche.langue, href: { pathname, params } });
        return [
          {
            page: lien("/recettes/[region]/[slug]"),
            historique: lien("/historique/[region]/[slug]"),
            fiche,
          },
        ];
      }),
    },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
