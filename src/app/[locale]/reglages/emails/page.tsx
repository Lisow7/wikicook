import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { ReglagesEmails } from "./ReglagesEmails";
import styles from "../reglages.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages/emails">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Emails" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Réglages > E-mails (planche J6 A6, CA8.5) : les deux e-mails du site, désactivés par défaut. */
export default async function PageEmails({ params }: PageProps<"/[locale]/reglages/emails">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Emails");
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
        <ReglagesEmails />
        <p className={styles.aide}>{t("pied")}</p>
      </main>
    </>
  );
}
