import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Icone } from "./icones";
import styles from "./LiensCompte.module.css";

/**
 * « Se connecter », ou le rond avec l'initiale. Les deux liens sont dans la page : le script du
 * <head> pose `data-compte` avant l'affichage et le CSS en montre un seul, sans JavaScript ni saut.
 * `rail` : icône au-dessus du mot, comme les autres entrées du rail.
 */
export function LiensCompte({ rail }: { rail?: { entree: string; icone: string; nom: string } }) {
  const t = useTranslations("Navigation");
  if (rail)
    return (
      <>
        <Link
          prefetch={false}
          href="/connexion"
          className={`${rail.entree} ${styles.rail} ${styles.sans}`}
        >
          <span className={rail.icone}>
            <Icone nom="profil" />
          </span>
          <span className={rail.nom}>{t("connexion")}</span>
        </Link>
        <Link
          prefetch={false}
          href="/reglages"
          className={`${rail.entree} ${styles.rail} ${styles.avec}`}
        >
          <span className={rail.icone}>
            <span className={styles.initiale} aria-hidden="true" />
          </span>
          <span className={rail.nom}>{t("compteCourt")}</span>
        </Link>
      </>
    );
  return (
    <>
      <Link prefetch={false} href="/connexion" className={`${styles.bouton} ${styles.sans}`}>
        <span>
          <Icone nom="profil" taille={18} />
          {t("seConnecter")}
        </span>
      </Link>
      <Link
        prefetch={false}
        href="/reglages"
        className={`${styles.rond} ${styles.avec}`}
        aria-label={t("compte")}
      >
        <span className={styles.initiale} aria-hidden="true" />
      </Link>
    </>
  );
}
