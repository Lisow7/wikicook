import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { MesDonnees } from "./MesDonnees";
import { TEXTES_TELECHARGER } from "./textes";
import styles from "../reglages.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages/donnees">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Donnees" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Mes données (CA8.3, planche « Mon compte ») : ce qui est gardé, où, le reprendre, le vider. */
export default async function PageDonnees({ params }: PageProps<"/[locale]/reglages/donnees">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Donnees");
  const tr = await getTranslations("Carnet");
  const tm = await getTranslations("MonCompte");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/reglages"
        libelleRetour={tr("retour")}
        retourConnecte={tm("retour")}
        titre={t("titre")}
      />
      <main className={styles.page}>
        <TextesDePage espaces={TEXTES_TELECHARGER}>
          <MesDonnees langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
