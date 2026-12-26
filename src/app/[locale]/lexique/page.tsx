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
  const t = await getTranslations({ locale, namespace: "Moteurs.lexique" });
  return {
    title: t("titre"),
    description: t("description"),
    alternates: alternatesTraduites("/lexique", locale as Locale),
  };
}

/**
 * Le lexique (CA5.3) : 7 catégories. Sur téléphone, on ouvre une catégorie ; dès 600 px, tous les
 * mots sont sur la page (planche F12, D3).
 */
export default async function PageLexique({ params }: PageProps<"/[locale]/lexique">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Lexique");

  return (
    <>
      <EnTete actif="lexique" />
      <main className={styles.page}>
        <div className={styles.tete}>
          <h1 className={styles.titre}>{t("titre")}</h1>
          <p className={styles.accroche}>{t("accroche")}</p>
          <p className={styles.meta}>{t("compte", { n: leLexique(locale).entrees.length })}</p>
        </div>
        {CATEGORIES.map((c) => {
          const entrees = entreesDe(c, locale);
          return (
            <section key={c} className={styles.categorie} aria-labelledby={`categorie-${c}`}>
              <h2 id={`categorie-${c}`}>
                <Link prefetch={false} href={{ pathname: "/lexique/[slug]", params: { slug: c } }}>
                  <span>{t(`categories.${c}`)}</span>{" "}
                  <small>{t("mots", { n: entrees.length })}</small>
                </Link>
              </h2>
              <p>
                {entrees.length
                  ? entrees
                      .slice(0, 4)
                      .map((e) => e.nom.toLocaleLowerCase(locale))
                      .join(", ")
                  : t("bientot")}
              </p>
              <ul>
                {entrees.map((e) => (
                  <li key={e.slug}>
                    <Link
                      prefetch={false}
                      href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}
                    >
                      {e.nom}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
      <PiedDePage memePage="/lexique" />
    </>
  );
}
