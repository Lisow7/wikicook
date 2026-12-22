import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { MesDonnees } from "./MesDonnees";
import styles from "../reglages.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages/donnees">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Donnees" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Mes données (CA8.3, planche J4 D3) : export et effacement de l'appareil. */
export default async function PageDonnees({ params }: PageProps<"/[locale]/reglages/donnees">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Donnees");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/reglages"
        libelleRetour={tc("retour")}
        titre={t("titre")}
      />
      <main className={styles.page}>
        <p className={styles.texte}>{t("intro")}</p>
        <h2 className={styles.rubrique}>{t("surAppareil")}</h2>
        <p className={styles.texte}>{t("surAppareilTexte")}</p>
        <MesDonnees />
      </main>
    </>
  );
}
