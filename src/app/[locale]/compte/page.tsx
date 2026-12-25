import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { LienMaTable } from "../ma-table/LienMaTable";
import { MonCompte } from "./MonCompte";
import styles from "./mon-compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Mon compte (planche du 2026-12-25), ouvert par l'initiale en haut du site. */
export default async function PageMonCompte({ params }: PageProps<"/[locale]/compte">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("MonCompte");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage actif="carnet" retour="/carnet" libelleRetour={tc("retour")} titre={t("titre")} />
      <main className={styles.page}>
        <TextesDePage
          espaces={["MonCompte", "Compte", "Emails", "Donnees", "Participation", "Reglages"]}
        >
          <MonCompte langue={locale} table={<LienMaTable />} />
        </TextesDePage>
      </main>
    </>
  );
}
