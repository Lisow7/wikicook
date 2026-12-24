import { useLocale, useTranslations } from "next-intl";
import { NOM_DU_SITE } from "@/config/site";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import styles from "./not-found.module.css";

/**
 * Page introuvable : un menu, la recherche et une sortie. Écrit à part, sans `EnTete` : ce fichier
 * compte dans le JavaScript de toutes les pages, et `EnTete` y ajouterait 7 Ko.
 */
export default function Introuvable() {
  const t = useTranslations("Introuvable");
  const locale = useLocale() as Locale;
  return (
    <>
      <nav aria-label={t("menu")} className={styles.menu}>
        <Link href="/" prefetch={false} className={styles.marque}>
          {NOM_DU_SITE}
          <span aria-hidden="true">.</span>
        </Link>
        <Link href="/lexique" prefetch={false}>
          {t("lexique")}
        </Link>
        <Link href="/carnet" prefetch={false}>
          {t("carnet")}
        </Link>
      </nav>
      <main className={styles.page}>
        <h1>{t("titre")}</h1>
        <p>{t("texte")}</p>
        <form action={getPathname({ locale, href: "/recherche" })} role="search">
          <label htmlFor="q">{t("chercher")}</label>
          <div>
            <input id="q" name="q" type="search" enterKeyHint="search" />
            <button type="submit">{t("ok")}</button>
          </div>
        </form>
        <Link href="/" prefetch={false}>
          {t("retour")}
        </Link>
      </main>
    </>
  );
}
