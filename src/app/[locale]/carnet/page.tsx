import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Icone } from "@/components/Navigation/icones";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { LienMaTable } from "../ma-table/LienMaTable";
import reglages from "../reglages/reglages.module.css";
import { Carnet } from "./Carnet";
import { Cote } from "./Cote";
import styles from "./carnet.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/carnet">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Carnet" });
  return { title: t("titre"), description: t("description"), robots: { index: false } };
}

/** Mon carnet (F7, planches J4, F16 et F12) : page statique, tout le contenu est lu sur l'appareil. */
export default async function PageCarnet({ params }: PageProps<"/[locale]/carnet">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tr = await getTranslations("Reglages");
  const ts = await getTranslations("Semaine");
  const tp = await getTranslations("Participation");
  const moi = (
    <section aria-labelledby="carnet-moi" className={styles.moi}>
      <h2 id="carnet-moi" className={styles.rubrique}>
        {tr("moi")}
      </h2>
      <Link prefetch={false} href="/ma-semaine" className={reglages.lien}>
        <span className={reglages.avecIcone}>
          <Icone nom="semaine" />
          {ts("titre")}
        </span>
        <span className={reglages.valeur}>{ts("entree")}</span>
      </Link>
      <LienMaTable icone={<Icone nom="marmite" />} />
      <Link prefetch={false} href="/participation" className={reglages.lien}>
        <span className={reglages.avecIcone}>
          <Icone nom="crayon" />
          {tp("titre")}
        </span>
      </Link>
      <Link prefetch={false} href="/reglages" className={reglages.lien}>
        <span className={reglages.avecIcone}>
          <Icone nom="reglages" />
          {tr("titre")}
        </span>
      </Link>
    </section>
  );
  return (
    <>
      <EnTete actif="carnet" />
      <main className={styles.page}>
        <Suspense fallback={<Cote vue={null}>{moi}</Cote>}>
          <Carnet>{moi}</Carnet>
        </Suspense>
      </main>
      <PiedDePage memePage="/carnet" />
    </>
  );
}
