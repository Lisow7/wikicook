import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { TEXTES_TELECHARGER } from "../donnees/textes";
import { Supprimer } from "./Supprimer";
import styles from "../../compte/compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reglages/supprimer">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MonCompte" });
  return {
    title: t("supprimer"),
    description: t("Supprimer.description"),
    robots: { index: false },
  };
}

/** Supprimer mon compte (CA8.3, planche « Mon compte ») : immédiat et définitif, après une case. */
export default async function PageSupprimer({ params }: PageProps<"/[locale]/reglages/supprimer">) {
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
        titre={t("Supprimer.titre")}
      />
      <main className={styles.page}>
        <TextesDePage espaces={TEXTES_TELECHARGER}>
          <Supprimer langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
