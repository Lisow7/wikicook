import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import { Picto } from "@/components/Etiquette/pictos";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { MaTable } from "./MaTable";
import reglages from "../reglages/reglages.module.css";
import styles from "./maTable.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ma-table">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "MaTable" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Ma table (planche F16, D4) : personnes, régime et allergènes à éviter. */
export default async function PageMaTable({ params }: PageProps<"/[locale]/ma-table">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("MaTable");
  const tl = await getTranslations("Lexique");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage actif="carnet" retour="/carnet" libelleRetour={tc("retour")} titre={t("titre")} />
      <main className={reglages.page}>
        <TextesDePage espaces={["MaTable", "Reglages"]}>
          <MaTable
            allergenes={ALLERGENES.map((cle) => ({
              cle,
              etiquette: (
                <Etiquette genre="contient" picto={<Picto nom={cle} />}>
                  {tl(`allergene.${cle}`)}
                </Etiquette>
              ),
            }))}
          />
        </TextesDePage>
        <p className={styles.effet}>{t("effet")}</p>
        <p className={styles.reste}>
          <strong>{t("resteTitre")}</strong> {t("reste")}
        </p>
      </main>
    </>
  );
}
