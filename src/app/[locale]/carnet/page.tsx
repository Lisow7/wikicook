import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage, LienReglages } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { Carnet } from "./Carnet";
import styles from "./carnet.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/carnet">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Carnet" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Mon carnet (F7, planche J4) : page statique, tout le contenu est lu sur l'appareil. */
export default async function PageCarnet({ params }: PageProps<"/[locale]/carnet">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/"
        libelleRetour={t("retour")}
        titre={t("titre")}
        droite={<LienReglages libelle={t("reglages")} />}
      />
      <main className={styles.page}>
        {/* Rendu par le serveur : visible avant la lecture de l'appareil (premier affichage rapide). */}
        <p className={styles.chapeau}>{t("description")}</p>
        <Carnet />
      </main>
      <PiedDePage />
    </>
  );
}
