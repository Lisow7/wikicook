import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { LienMaTable } from "../ma-table/LienMaTable";
import reglages from "../reglages/reglages.module.css";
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
  const tr = await getTranslations("Reglages");
  const tp = await getTranslations("Participation");
  return (
    <>
      <EnTetePage actif="carnet" retour="/" libelleRetour={t("retour")} titre={t("titre")} />
      <main className={styles.page}>
        {/* Rendu par le serveur : visible avant la lecture de l'appareil (premier affichage rapide). */}
        <p className={styles.chapeau}>{t("description")}</p>
        <Carnet>
          <section aria-labelledby="carnet-moi">
            <h2 id="carnet-moi" className={styles.rubrique}>
              {tr("moi")}
            </h2>
            <LienMaTable />
            <Link prefetch={false} href="/participation" className={reglages.lien}>
              <span>{tp("titre")}</span>
              <span aria-hidden="true">›</span>
            </Link>
            <Link prefetch={false} href="/reglages" className={reglages.lien}>
              <span>{tr("titre")}</span>
              <span aria-hidden="true">›</span>
            </Link>
          </section>
        </Carnet>
      </main>
      <PiedDePage />
    </>
  );
}
