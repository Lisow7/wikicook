import type { ComponentProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import { INVITATION_DISCORD, URL_DU_SITE } from "@/config/site";
import { Link } from "@/i18n/navigation";
import styles from "./PiedDePage.module.css";

const coeur = (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);

const bulle = (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
  </svg>
);

/**
 * Pied de page (planche J6, B1) : en bas de chaque page de lecture, jamais en mode cuisine.
 * Aucun JavaScript : liens simples, non préchargés (budget de la fiche).
 * `memePage` : l'adresse de cette page dans l'autre langue, pour ne pas revenir à l'accueil.
 */
export function PiedDePage({ memePage }: { memePage: ComponentProps<typeof Link>["href"] }) {
  const t = useTranslations("Pied");
  const langue = useLocale();
  const wiki = [
    ["/comment-on-verifie", t("verifier")],
    ["/securite-en-cuisine", t("securite")],
    ["/regles", t("regles")],
    ["/a-propos", t("aPropos")],
  ] as const;
  const legal = [
    ["/mentions-legales", t("mentions")],
    ["/confidentialite", t("confidentialite")],
    ["/conditions", t("conditions")],
    ["/accessibilite", t("accessibilite")],
  ] as const;
  return (
    <footer className={styles.pied}>
      <div className={styles.colonnes}>
        <nav aria-label={t("wiki")}>
          <p className={styles.titre}>{t("wiki")}</p>
          <ul>
            {wiki.map(([href, nom]) => (
              <li key={href}>
                <Link href={href} prefetch={false}>
                  {nom}
                </Link>
              </li>
            ))}
            {INVITATION_DISCORD && (
              <li>
                <a href={`${URL_DU_SITE}/discord`}>{t("discord")}</a>
              </li>
            )}
          </ul>
        </nav>
        <nav aria-label={t("legal")}>
          <p className={styles.titre}>{t("legal")}</p>
          <ul>
            {legal.map(([href, nom]) => (
              <li key={href}>
                <Link href={href} prefetch={false}>
                  {nom}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {/* Dons : bouton visible mais inactif tant que le site n'est pas complet (choix de Lisow). */}
      <div className={styles.soutien}>
        <div className={styles.boutons}>
          {INVITATION_DISCORD && (
            <a className={styles.rejoindre} href={`${URL_DU_SITE}/discord`}>
              {bulle}
              <span>{t("rejoindre")}</span>
            </a>
          )}
          <p className={styles.don} aria-disabled="true">
            {coeur}
            <span>{t("soutenir")}</span>
            <span className={styles.bientot}>{t("bientot")}</span>
          </p>
        </div>
        <p className={styles.petit}>{t("dons")}</p>
      </div>
      <div>
        <p className={styles.contact}>
          {t("ecrire")} <a href="mailto:contact@wikicook.fr">contact@wikicook.fr</a>
        </p>
        <p className={styles.petit}>
          {t("licence")} ·{" "}
          <Link
            href={memePage}
            locale={langue === "fr" ? "en" : "fr"}
            prefetch={false}
            lang={langue === "fr" ? "en" : "fr"}
          >
            {langue === "fr" ? "English" : "Français"}
          </Link>
        </p>
      </div>
    </footer>
  );
}
