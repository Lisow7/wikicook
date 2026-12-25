import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { Connexions } from "./Connexions";
import styles from "../compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte/connexions">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return {
    title: t("connexions"),
    description: t("Connexions.description"),
    robots: { index: false },
  };
}

/** Mon compte > Se connecter avec (planche « Mon compte ») : ajouter ou retirer Google et Discord. */
export default async function PageConnexions({ params }: PageProps<"/[locale]/compte/connexions">) {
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
        titre={t("connexions")}
      />
      <main className={styles.page}>
        <TextesDePage espaces={["MonCompte", "Compte"]}>
          <Connexions langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
