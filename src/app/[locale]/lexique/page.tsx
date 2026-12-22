import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { CATEGORIES } from "@/lib/contenu/lexique";
import { entreesDe, leLexique } from "@/lib/data/lexique";
import styles from "./lexique.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/lexique">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Lexique" });
  return {
    title: t("titre"),
    description: t("accroche"),
    alternates: alternatesTraduites("/lexique", locale as Locale),
  };
}

/** Le lexique (CA5.3, planche J3 D1) : 7 catégories, chacune parcourue de A à Z. */
export default async function PageLexique({ params }: PageProps<"/[locale]/lexique">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Lexique");
  const total = leLexique().entrees.length;

  return (
    <>
      <EnTete actif="lexique" />
      <main className={styles.page}>
        <h1 className={styles.titre}>{t("titre")}</h1>
        <p className={styles.accroche}>{t("accroche")}</p>
        <ol className={styles.categories}>
          {CATEGORIES.map((c, i) => {
            const entrees = entreesDe(c);
            return (
              <li key={c}>
                <Link href={{ pathname: "/lexique/[slug]", params: { slug: c } }}>
                  <span className={styles.numero} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className={styles.nomCategorie}>{t(`categories.${c}`)}</span>
                    <span className={styles.exemples}>
                      {entrees.length
                        ? entrees
                            .slice(0, 4)
                            .map((e) => e.nom.toLocaleLowerCase(locale))
                            .join(", ")
                        : t("bientot")}
                    </span>
                  </span>
                  <span className={styles.compte}>{entrees.length}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className={styles.meta}>{t("compte", { n: total })}</p>
      </main>
      <PiedDePage />
    </>
  );
}
