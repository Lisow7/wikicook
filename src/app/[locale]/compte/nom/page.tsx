import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { ChangerNom } from "./ChangerNom";
import styles from "../compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte/nom">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return { title: t("nom"), description: t("Nom.description"), robots: { index: false } };
}

/** Mon compte > Nom affiché (planche « Mon compte ») : aperçu de ce que les autres verront. */
export default async function PageNom({ params }: PageProps<"/[locale]/compte/nom">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("MonCompte");
  return (
    <>
      <EnTetePage actif="carnet" retour="/compte" libelleRetour={t("retour")} titre={t("nom")} />
      <main className={styles.page}>
        <TextesDePage espaces={["MonCompte", "Compte"]}>
          <ChangerNom />
        </TextesDePage>
      </main>
    </>
  );
}
