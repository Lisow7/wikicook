import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { Supprimer } from "./Supprimer";
import styles from "../../compte/compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages/supprimer">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Compte" });
  return {
    title: t("supprimerTitre"),
    description: t("supprimerDescription"),
    robots: { index: false },
  };
}

/** Supprimer mon compte (CA8.3, planche J4 D4) : immédiat et définitif, après une case. */
export default async function PageSupprimer({ params }: PageProps<"/[locale]/reglages/supprimer">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Compte");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/reglages/donnees"
        libelleRetour={tc("retour")}
        titre={t("supprimerTitre")}
      />
      <main className={styles.page}>
        <h2 className={styles.rubrique}>{t("seraEfface")}</h2>
        <ul className={styles.liste}>
          <li>
            <span aria-hidden="true">×</span>
            {t("efface1")}
          </li>
          <li>
            <span aria-hidden="true">×</span>
            {t("efface2")}
          </li>
        </ul>
        <h2 className={styles.rubrique}>{t("resteraWiki")}</h2>
        <ul className={styles.liste}>
          <li>
            <span aria-hidden="true">·</span>
            {t("reste1")}
          </li>
        </ul>
        <p className={styles.aide}>{t("sauvegardes")}</p>
        <Supprimer />
      </main>
    </>
  );
}
