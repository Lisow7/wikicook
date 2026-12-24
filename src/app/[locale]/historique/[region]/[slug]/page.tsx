import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { regionParId } from "@/lib/contenu/regions";
import { ficheParAdresse, toutesLesFiches } from "@/lib/data/recettes";
import { EnTeteSignaler } from "../../../signaler/EnTeteSignaler";
import styles from "../../../modifier/[region]/[slug]/editeur.module.css";
import { Historique } from "./Historique";

/**
 * Historique d'une fiche (CA9.6, planche J5 E1-E2). Page statique, ouverte à tous mais pas
 * indexée : les versions sont lues en base au chargement, par l'API.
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
  const t = await getTranslations({ locale, namespace: "Historique" });
  return { title: t("titrePage", { titre: fiche.titre }), robots: { index: false, follow: false } };
}

export default async function PageHistorique({ params }: { params: Promise<Params> }) {
  const { locale, fiche } = await trouver(await params);
  setRequestLocale(locale);
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const t = await getTranslations("Historique");
  const chemins = { region: region[locale].slug, slug: fiche.slug };
  const adresse = getPathname({
    locale,
    href: { pathname: "/recettes/[region]/[slug]", params: chemins },
  });
  return (
    <>
      <EnTeteSignaler titre={t("titre")} fermer={t("fermer")} adresse={adresse} />
      <main className={styles.page}>
        <TextesDePage espaces={["Historique", "Decider", "Modifier"]}>
          <Historique
            langue={locale}
            fiche={{ id: `${fiche.region}/${fiche.slug}`, titre: fiche.titre, adresse }}
          />
        </TextesDePage>
      </main>
    </>
  );
}
