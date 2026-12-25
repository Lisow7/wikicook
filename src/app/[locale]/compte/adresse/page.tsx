import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { ChangerAdresse } from "./ChangerAdresse";
import styles from "../compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/compte/adresse">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return { title: t("adresse"), description: t("Adresse.description"), robots: { index: false } };
}

/** Mon compte > Adresse e-mail (planche « Mon compte ») : un code à la nouvelle adresse, puis c'est fait. */
export default async function PageAdresse({ params }: PageProps<"/[locale]/compte/adresse">) {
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
        titre={t("adresse")}
      />
      <main className={styles.page}>
        <TextesDePage espaces={["MonCompte", "Compte"]}>
          <ChangerAdresse langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
