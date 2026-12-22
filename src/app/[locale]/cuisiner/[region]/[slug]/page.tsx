import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import { ficheParAdresse, toutesLesFiches } from "@/lib/data/recettes";
import { TextesDePage } from "@/i18n/TextesDePage";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { ModeCuisine } from "./ModeCuisine";
import { NoterRecette } from "./NoterRecette";

/**
 * Mode cuisine (SPEC F3, planche J2) : une page à part, plein écran, pour que la fiche garde son
 * JavaScript léger. Statique : tout ce qui change (étape, minuteurs) vit sur l'appareil.
 */
export const dynamicParams = false;

type Params = { locale: string; region: string; slug: string };

// Mêmes adresses que la fiche. Une fiche pas encore traduite n'a pas de mode cuisine dans l'autre
// langue : `trouver` répond 404. Constaté avec Next.js 16.5 : si une langue renvoie une liste vide
// ici, aucune page n'est construite pour les autres ; on renvoie donc toutes les langues.
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const langue = params.locale as Locale;
  return (await toutesLesFiches()).flatMap((f) => {
    const region = regionParId(f.region);
    return region ? [{ region: region[langue].slug, slug: f.slug }] : [];
  });
}

async function trouver(params: Params) {
  if (!hasLocale(routing.locales, params.locale)) notFound();
  const fiche = await ficheParAdresse(params.locale, params.region, params.slug);
  if (!fiche || fiche.langue !== params.locale) notFound();
  return { locale: params.locale, fiche };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, fiche } = await trouver(await params);
  const t = await getTranslations({ locale, namespace: "Cuisine" });
  // Un outil, pas un contenu : jamais indexé, la fiche est la page de référence.
  return { title: t("titrePage", { titre: fiche.titre }), robots: { index: false, follow: true } };
}

export default async function PageCuisiner({ params }: { params: Promise<Params> }) {
  const { locale, fiche } = await trouver(await params);
  setRequestLocale(locale);
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const chemins = { region: region[locale].slug, slug: fiche.slug };

  return (
    <ModeCuisine
      recette={{
        id: `${fiche.region}/${fiche.slug}`,
        titre: fiche.titre,
        langue: fiche.langue,
        portions: fiche.portions,
        materiel: fiche.materiel,
        ingredients: fiche.ingredients,
        temps: fiche.temps,
        conservation: fiche.conservation,
        adresseFiche: getPathname({
          locale,
          href: { pathname: "/recettes/[region]/[slug]", params: chemins },
        }),
        adresse: getPathname({
          locale,
          href: { pathname: "/cuisiner/[region]/[slug]", params: chemins },
        }),
      }}
      noter={
        <TextesDePage espaces={["Noter"]}>
          <NoterRecette
            fiche={`${fiche.region}/${fiche.slug}`}
            langue={locale}
            cleSite={cleSiteTurnstile()}
            signaler={getPathname({
              locale,
              href: {
                pathname: "/signaler/[region]/[slug]",
                params: chemins,
                query: { genre: "error" },
              },
            })}
          />
        </TextesDePage>
      }
    />
  );
}
