import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { Deconnexion } from "./Deconnexion";
import styles from "../compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte/deconnexion">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return {
    title: t("deconnecter"),
    description: t("Deconnexion.description"),
    robots: { index: false },
  };
}

/** Mon compte > Se déconnecter (planche « Mon compte ») : ici, ou de tous les appareils. */
export default async function PageDeconnexion({
  params,
}: PageProps<"/[locale]/compte/deconnexion">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("MonCompte");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/compte"
        libelleRetour={t("retour")}
        titre={t("deconnecter")}
      />
      <main className={styles.page}>
        <TextesDePage espaces={["MonCompte", "Compte"]}>
          <Deconnexion />
        </TextesDePage>
      </main>
    </>
  );
}
