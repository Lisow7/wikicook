import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { estIngredient } from "@/lib/contenu/lexique";
import { regionParId } from "@/lib/contenu/regions";
import { leLexique } from "@/lib/data/lexique";
import { ficheParAdresse, toutesLesFiches } from "@/lib/data/recettes";
import { EnTeteSignaler } from "../../../signaler/EnTeteSignaler";
import { Editeur } from "./Editeur";
import styles from "./editeur.module.css";

/**
 * Modifier une fiche (SPEC F9, planche J5 C). Page statique : la version à modifier est lue en
 * base au chargement, par l'API, pour partir toujours de la dernière version publiée.
 */
export const dynamicParams = false;

type Params = { locale: string; region: string; slug: string };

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
  const t = await getTranslations({ locale, namespace: "Modifier" });
  return { title: t("titrePage", { titre: fiche.titre }), robots: { index: false, follow: false } };
}

export default async function PageModifier({ params }: { params: Promise<Params> }) {
  const { locale, fiche } = await trouver(await params);
  setRequestLocale(locale);
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const t = await getTranslations("Modifier");
  const chemins = { region: region[locale].slug, slug: fiche.slug };
  const adresse = getPathname({
    locale,
    href: { pathname: "/recettes/[region]/[slug]", params: chemins },
  });
  const signaler = getPathname({
    locale,
    href: { pathname: "/signaler/[region]/[slug]", params: chemins },
  });
  // Seuls les ingrédients du lexique servent à relier (leurs allergènes en dépendent).
  const lexique = leLexique()
    .entrees.filter((e) => estIngredient(e.categorie))
    .map((e) => ({ slug: e.slug, nom: e.nom }));
  return (
    <>
      <EnTeteSignaler titre={t("titre")} fermer={t("fermer")} adresse={adresse} />
      <main className={styles.page}>
        <TextesDePage espaces={["Modifier"]}>
          <Editeur
            langue={locale}
            fiche={{ id: `${fiche.region}/${fiche.slug}`, titre: fiche.titre, adresse, signaler }}
            lexique={lexique}
          />
        </TextesDePage>
      </main>
    </>
  );
}
