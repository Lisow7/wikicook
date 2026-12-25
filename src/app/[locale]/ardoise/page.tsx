import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Ardoise } from "@/components/Demander/Ardoise";
import styles from "@/components/Demander/Demander.module.css";
import { EnTete } from "@/components/EnTete/EnTete";
import { Icone } from "@/components/Navigation/icones";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { ardoise } from "@/lib/data/ardoise";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ardoise">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Ardoise" });
  return {
    title: t("titre"),
    description: t("description"),
    // Une liste qui change sans cesse et ne donne rien à cuisiner : pas pour les moteurs.
    robots: { index: false, follow: true },
  };
}

/** À l'ardoise : les recettes demandées par les visiteurs, une voix par personne. */
export default async function PageArdoise({ params }: PageProps<"/[locale]/ardoise">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Ardoise");
  const demandes = await ardoise();
  return (
    <>
      <EnTete actif="recettes" />
      <main className={styles.ardoise}>
        <Link prefetch={false} href="/recettes" className={styles.retour}>
          <Icone nom="retour" taille={20} />
          {t("retour")}
        </Link>
        <h1>{t("titre")}</h1>
        {demandes ? (
          <>
            <p className={styles.intro}>{t("intro")}</p>
            <TextesDePage espaces={["Ardoise"]}>
              <Ardoise demandes={demandes} langue={locale} cleSite={cleSiteTurnstile()} />
            </TextesDePage>
          </>
        ) : (
          <p className={styles.intro}>{t("fermee")}</p>
        )}
      </main>
      <PiedDePage memePage="/ardoise" />
    </>
  );
}
