import type { ReactNode } from "react";
import { Navigation, type Rubrique } from "@/components/Navigation/Navigation";
import { Icone } from "@/components/Navigation/icones";
import { Link } from "@/i18n/navigation";
import styles from "./EnTete.module.css";

type Retour = "/" | "/carnet" | "/reglages" | "/reglages/donnees" | "/participation" | "/relecture";

/**
 * En-tête des pages « application » (carnet, réglages, planche J4) : retour à gauche,
 * titre de la page au centre. La navigation s'ajoute en bas sur téléphone,
 * à gauche ou au-dessus dès 600 px.
 */
export function EnTetePage({
  retour,
  libelleRetour,
  titre,
  actif,
  tache,
  colonne,
}: {
  retour: Retour;
  libelleRetour: string;
  titre: ReactNode;
  actif?: Rubrique;
  /** Formulaire ou relecture : pas de menu en bas du téléphone. */
  tache?: boolean;
  /**
   * Page avec une colonne à gauche dès 900 px : le titre va au-dessus du texte (« sommaire »)
   * ou au-dessus de la liste (« file »).
   */
  colonne?: "sommaire" | "file";
}) {
  return (
    <>
      <Navigation actif={actif} tache={tache} />
      <header className={`${styles.haut} ${styles.page}`} data-colonne={colonne}>
        <Link prefetch={false} href={retour} className={styles.icone} aria-label={libelleRetour}>
          <Icone nom="retour" />
        </Link>
        <h1 className={styles.titrePage}>{titre}</h1>
        <span aria-hidden="true" />
      </header>
    </>
  );
}
