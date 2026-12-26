import type { ReactNode } from "react";
import { Navigation, type Rubrique } from "@/components/Navigation/Navigation";
import { Icone } from "@/components/Navigation/icones";
import compte from "@/components/Navigation/LiensCompte.module.css";
import { Link } from "@/i18n/navigation";
import styles from "./EnTete.module.css";

type Retour = "/" | "/carnet" | "/reglages" | "/compte" | "/participation" | "/relecture";

/**
 * En-tête des pages « application » (carnet, réglages, planche J4) : retour à gauche,
 * titre de la page au centre. La navigation s'ajoute en bas sur téléphone,
 * à gauche ou au-dessus dès 600 px.
 */
export function EnTetePage({
  retour,
  libelleRetour,
  retourConnecte,
  titre,
  actif,
  tache,
  colonne,
  droite,
}: {
  retour: Retour;
  libelleRetour: string;
  /** Page ouverte aussi depuis « Mon compte » : son retour y ramène quand on est connecté. */
  retourConnecte?: string;
  titre: ReactNode;
  actif?: Rubrique;
  /** Formulaire ou relecture : pas de menu en bas du téléphone. */
  tache?: boolean;
  /**
   * Page avec une colonne à gauche dès 900 px : le titre va au-dessus du texte (« sommaire »)
   * ou au-dessus de la liste (« file »).
   */
  colonne?: "sommaire" | "file";
  /** Un lien à droite du titre. */
  droite?: ReactNode;
}) {
  return (
    <>
      <Navigation actif={actif} tache={tache} />
      <header className={`${styles.haut} ${styles.page}`} data-colonne={colonne}>
        <Link
          prefetch={false}
          href={retour}
          className={retourConnecte ? `${styles.icone} ${compte.sans}` : styles.icone}
          aria-label={libelleRetour}
        >
          <Icone nom="retour" />
        </Link>
        {retourConnecte && (
          <Link
            prefetch={false}
            href="/compte"
            className={`${styles.icone} ${compte.avec}`}
            aria-label={retourConnecte}
          >
            <Icone nom="retour" />
          </Link>
        )}
        <h1 className={styles.titrePage}>{titre}</h1>
        {droite ? <div className={styles.droite}>{droite}</div> : <span aria-hidden="true" />}
      </header>
    </>
  );
}
