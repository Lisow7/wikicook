import type { ReactNode } from "react";
import { Navigation, type Rubrique } from "@/components/Navigation/Navigation";
import { Link } from "@/i18n/navigation";
import styles from "./EnTete.module.css";

type Retour = "/" | "/carnet" | "/reglages" | "/reglages/donnees" | "/participation";

const chevron = (
  <svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

/**
 * En-tête des pages « application » (carnet, réglages, planche J4) : retour à gauche,
 * titre de la page au centre, une action à droite. Dès 600 px, la navigation des grands écrans
 * (planche F12) s'ajoute au-dessus ou à gauche.
 */
export function EnTetePage({
  retour,
  libelleRetour,
  titre,
  droite,
  actif,
}: {
  retour: Retour;
  libelleRetour: string;
  titre: string;
  droite?: ReactNode;
  actif?: Rubrique;
}) {
  return (
    <>
      <Navigation actif={actif} />
      <header className={`${styles.haut} ${styles.page}`}>
        <Link prefetch={false} href={retour} className={styles.icone} aria-label={libelleRetour}>
          {chevron}
        </Link>
        <h1 className={styles.titrePage}>{titre}</h1>
        {droite ?? <span aria-hidden="true" />}
      </header>
    </>
  );
}

/** Icône « réglages » de l'en-tête du carnet. */
export function LienReglages({ libelle }: { libelle: string }) {
  return (
    <Link prefetch={false} href="/reglages" className={styles.icone} aria-label={libelle}>
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </svg>
    </Link>
  );
}
