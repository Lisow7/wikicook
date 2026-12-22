import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnTete } from "@/components";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { REGIONS } from "@/lib/contenu/regions";
import { toutesLesFiches } from "@/lib/data/recettes";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? { alternates: alternatesTraduites("/", locale) } : {};
}

/** Accueil de lancement (planche J6, C1) : trois portes, les régions et leurs fiches, le pied de page. */
export default async function Accueil({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Accueil");
  const fiches = await toutesLesFiches();

  return (
    <>
      <EnTete />
      <main className={styles.page}>
        <div className={styles.bande} aria-hidden="true">
          {REGIONS.map((r) => (
            <span key={r.id} style={{ background: `var(--region-${r.id})` }} />
          ))}
        </div>
        <h1 className={styles.titre}>{t("titre")}</h1>
        <p className={styles.promesse}>{t("promesse")}</p>
        <nav aria-label={t("raccourcis")} className={styles.raccourcis}>
          <ol>
            <li>
              <Link href="/recherche">
                <span>01</span>
                {t("chercher")}
              </Link>
            </li>
            <li>
              <Link href="/avec-ce-que-j-ai">
                <span>02</span>
                {t("avecCeQueJai")}
              </Link>
            </li>
            <li>
              <Link href="/lexique">
                <span>03</span>
                {t("lexique")}
              </Link>
            </li>
          </ol>
        </nav>
        <section aria-labelledby="par-region" className={styles.regions}>
          <h2 id="par-region">
            <span>{t("parRegion")}</span>
            <span>{t("fiches", { n: fiches.length })}</span>
          </h2>
          <ul>
            {REGIONS.map((r) => (
              <li key={r.id}>
                <Link
                  href={{ pathname: "/recettes/[region]", params: { region: r[locale].slug } }}
                  prefetch={false}
                >
                  <span aria-hidden="true" style={{ background: `var(--region-${r.id})` }} />
                  {r[locale].nom}
                  <small>
                    {t("fiches", { n: fiches.filter((f) => f.region === r.id).length })}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <PiedDePage />
    </>
  );
}
