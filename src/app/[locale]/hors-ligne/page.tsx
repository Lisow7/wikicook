import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Poele } from "@/components/Panne/Poele";
import styles from "@/components/Panne/Panne.module.css";
import { NOM_DU_SITE } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/hors-ligne">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Panne" });
  return { title: t("horsLigne"), robots: { index: false, follow: false } };
}

/**
 * Pas de réseau, et la page demandée n'est pas sur l'appareil : le service worker (public/sw.js)
 * montre celle-ci à sa place, à la même adresse. Elle marche donc sans aucun script.
 */
export default async function PageHorsLigne({ params }: PageProps<"/[locale]/hors-ligne">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Panne");
  return (
    <>
      <nav aria-label={NOM_DU_SITE} className={styles.marque}>
        <a href={getPathname({ locale, href: "/" })}>
          {NOM_DU_SITE}
          <span aria-hidden="true">.</span>
        </a>
      </nav>
      <main className={styles.page}>
        <Poele />
        <div>
          <h1>{t("horsLigne")}</h1>
          <p>{t("horsLigneTexte")}</p>
          <div className={styles.actions}>
            {/* Lien vide : la même adresse, donc la page que la personne voulait. */}
            <a href="">{t("reessayer")}</a>
            <a href={getPathname({ locale, href: "/carnet" })}>{t("carnet")}</a>
          </div>
        </div>
      </main>
    </>
  );
}
