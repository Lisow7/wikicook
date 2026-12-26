import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Casserole } from "@/components/Sauver/Casserole";
import sauver from "@/components/Sauver/Sauver.module.css";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { lesSoucis } from "@/lib/data/soucis";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import styles from "./sauver.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/sauver">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Sauver" });
  return {
    title: (await getTranslations({ locale, namespace: "Moteurs" }))("sauver"),
    description: t("description"),
    alternates: alternatesTraduites("/sauver", locale),
  };
}

/** « Sauver mon plat » : un souci, une casserole, un geste. */
export default async function PageSauver({ params }: PageProps<"/[locale]/sauver">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Sauver");
  return (
    <>
      <EnTete />
      <main className={styles.page}>
        <h1>{t("titre")}</h1>
        <p className={styles.question}>{t("question")}</p>
        <ul className={`${sauver.soucis} ${styles.casseroles}`}>
          {lesSoucis().map((s, i) => (
            <li key={s.id}>
              <Link
                prefetch={false}
                href={{ pathname: "/sauver/[souci]", params: { souci: s.adresse[locale] } }}
              >
                <Casserole id={s.id} premier={i < 9} />
                {s.nom[locale]}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <PiedDePage memePage="/sauver" />
    </>
  );
}
