import { Navigation } from "@/components/Navigation/Navigation";
import styles from "@/components/EnTete/EnTete.module.css";

/** En-tête « Signaler » (planche J5 A2) : une croix pour fermer, qui ramène d'où l'on vient. */
export function EnTeteSignaler({
  titre,
  fermer,
  adresse,
}: {
  titre: string;
  fermer: string;
  adresse: string;
}) {
  return (
    <>
      <Navigation tache />
      <header className={`${styles.haut} ${styles.page}`}>
        <a href={adresse} className={styles.icone} aria-label={fermer}>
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
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </a>
        <h1 className={styles.titrePage}>{titre}</h1>
        <span aria-hidden="true" />
      </header>
    </>
  );
}
