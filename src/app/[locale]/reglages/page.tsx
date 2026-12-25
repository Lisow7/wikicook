import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { LienMaTable } from "../ma-table/LienMaTable";
import { CompteReglages } from "./CompteReglages";
import { Reglages } from "./Reglages";
import styles from "./reglages.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Reglages" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Réglages (CA8.2, planche J4 D1-D2). */
export default async function PageReglages({ params }: PageProps<"/[locale]/reglages">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Reglages");
  const tc = await getTranslations("Carnet");
  const tm = await getTranslations("MonCompte");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/carnet"
        libelleRetour={tc("retour")}
        retourConnecte={tm("retour")}
        titre={t("titre")}
      />
      <main className={styles.page}>
        <CompteReglages monCompte={tm("titre")} />
        <Reglages table={<LienMaTable />} />
      </main>
    </>
  );
}
