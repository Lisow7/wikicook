import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnTete } from "@/components/EnTete/EnTete";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { ecrireDuree } from "@/i18n/duree";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { regionParId } from "@/lib/contenu/regions";
import { lesPlatsDuSoir } from "@/lib/data/semaine";
import { ATTENTE_MAX } from "@/lib/domain/choix";
import { Semaine } from "./Semaine";
import styles from "./semaine.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ma-semaine">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Semaine" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/**
 * « Ma semaine » (planche « Surprendre, sauver, prévoir ») : sept nappes, une par soir. Page
 * statique, avec tous les plats possibles : le tirage, « ma table » et la semaine choisie restent
 * sur l'appareil.
 */
export default async function PageSemaine({ params }: PageProps<"/[locale]/ma-semaine">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tc = await getTranslations("Carnet");
  const tt = await getTranslations("Toutes");
  const duree = await ecrireDuree();

  return (
    <>
      <EnTete actif="carnet" retour={{ href: "/carnet", nom: tc("titre") }} />
      <main className={styles.page}>
        <TextesDePage espaces={["Semaine"]}>
          <Semaine
            maTable={getPathname({ locale, href: "/ma-table" })}
            mesCourses={getPathname({
              locale,
              href: { pathname: "/carnet", query: { onglet: "courses" } },
            })}
            ingredients={`/${locale}/ma-semaine/courses.json`}
            plats={(await lesPlatsDuSoir(locale)).map(({ langue, ...p }) => ({
              ...p,
              ...(langue === locale ? {} : { langue }),
              duree: `${duree(p.minutes)}${p.attente > ATTENTE_MAX ? ` ${tt("repos")}` : ""}`,
              href: getPathname({
                locale,
                href: {
                  pathname: "/recettes/[region]/[slug]",
                  params: { region: regionParId(p.region)![locale].slug, slug: p.slug },
                },
              }),
            }))}
          />
        </TextesDePage>
      </main>
      <PiedDePage memePage="/ma-semaine" />
    </>
  );
}
