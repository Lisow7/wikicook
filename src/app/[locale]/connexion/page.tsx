import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { ConnexionEmail } from "./ConnexionEmail";
import styles from "../compte/compte.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/connexion">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Compte" });
  return {
    title: t("connexionTitre"),
    description: t("connexionDescription"),
    robots: { index: false, follow: true },
  };
}

const coche = (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m5 12 5 5 9-10" />
  </svg>
);

/**
 * Se connecter (CA8.1, planches J4 C1 et J6 A1) : page statique. Google et Discord sont des liens
 * vers notre serveur ; seul le formulaire e-mail charge un peu de JavaScript. Un échec revient ici
 * avec #erreur (ou #lien-expire pour le lien de l'e-mail).
 */
export default async function PageConnexion({ params }: PageProps<"/[locale]/connexion">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Compte");
  const tc = await getTranslations("Carnet");
  return (
    <>
      <EnTetePage
        actif="carnet"
        retour="/carnet"
        libelleRetour={tc("retour")}
        titre={t("connexionTitre")}
      />
      <main className={styles.page}>
        <div id="erreur" className={styles.erreur} role="alert">
          <strong>{t("erreurTitre")}</strong> {t("erreurTexte")}
        </div>
        <div id="lien-expire" className={styles.erreur} role="alert">
          <strong>{t("lienExpireTitre")}</strong> {t("lienExpireTexte")}
        </div>
        <h2 className={`${styles.grandTitre} ${styles.autour}`}>{t("accroche")}</h2>
        <ul className={`${styles.avantages} ${styles.autour}`}>
          {(["avantage1", "avantage2", "avantage3"] as const).map((a) => (
            <li key={a}>
              {coche}
              {t(a)}
            </li>
          ))}
        </ul>
        <div className={`${styles.fournisseurs} ${styles.autour}`}>
          <a
            href={`/api/compte/connexion?fournisseur=google&langue=${locale}`}
            className={styles.fournisseur}
          >
            <span aria-hidden="true" className={styles.logo}>
              G
            </span>
            {t("google")}
          </a>
          <a
            href={`/api/compte/connexion?fournisseur=discord&langue=${locale}`}
            className={styles.fournisseur}
          >
            <span aria-hidden="true" className={styles.logoCarre}>
              D
            </span>
            {t("discord")}
          </a>
        </div>
        <p className={`${styles.ou} ${styles.autour}`}>{t("ou")}</p>
        <ConnexionEmail langue={locale} cleSite={cleSiteTurnstile()} />
        <p className={`${styles.aide} ${styles.autour}`}>{t("facultatif")}</p>
        <p className={`${styles.centre} ${styles.autour}`}>
          <Link href="/carnet" prefetch={false} className={styles.lienTexte}>
            {t("plusTard")}
          </Link>
        </p>
      </main>
    </>
  );
}
