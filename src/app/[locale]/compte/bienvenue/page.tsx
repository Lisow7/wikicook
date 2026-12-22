import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { Bienvenue } from "./Bienvenue";
import styles from "../compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte/bienvenue">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Compte" });
  return {
    title: t("bienvenueTitre"),
    description: t("bienvenueDescription"),
    robots: { index: false },
  };
}

/** Créer le compte après Google ou Discord (CA8.4, planche J4 C2) : nom affiché + case 15 ans. */
export default async function PageBienvenue({ params }: PageProps<"/[locale]/compte/bienvenue">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Compte");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage
        actif="carnet"
        tache
        retour="/carnet"
        libelleRetour={tc("retour")}
        titre={t("bienvenueTitre")}
      />
      <main className={styles.page}>
        <Bienvenue langue={locale} />
      </main>
    </>
  );
}
