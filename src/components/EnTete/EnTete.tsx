import type { ComponentProps, CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { NOM_DU_SITE } from "@/config/site";
import { Navigation } from "@/components/Navigation/Navigation";
import { Link } from "@/i18n/navigation";
import styles from "./EnTete.module.css";

/**
 * En-tête des pages publiques : le carnet à gauche (planche J4), la marque au centre, la loupe à
 * droite (planche J3). La pastille du carnet s'affiche par CSS (`data-carnet-nouveau` sur <html>,
 * posé avant l'affichage) : aucun JavaScript de plus sur les pages.
 * Dès 600 px, la navigation des grands écrans prend sa place (planche F12).
 * `bande` : couleur du filet du bas (celle de la région d'une fiche).
 */
export function EnTete(props: ComponentProps<typeof Navigation>) {
  const { bande } = props;
  const t = useTranslations("Recherche");
  const tc = useTranslations("Carnet");
  return (
    <>
      <Navigation {...props} />
      <header
        className={`${styles.haut} ${styles.telephone}`}
        style={bande ? ({ "--couleur-bande": bande } as CSSProperties) : undefined}
      >
        <Link prefetch={false} href="/carnet" className={styles.icone} aria-label={tc("ouvrir")}>
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 3v7l2-1.5 2 1.5V3" />
          </svg>
          <span className={styles.pastille} aria-hidden="true" />
        </Link>
        <Link href="/" className={styles.marque}>
          {NOM_DU_SITE}
          <span aria-hidden="true">.</span>
        </Link>
        <Link href="/recherche" className={styles.icone} aria-label={t("ouvrir")}>
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </Link>
      </header>
    </>
  );
}
