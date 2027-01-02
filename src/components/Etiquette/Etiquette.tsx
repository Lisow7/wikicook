import type { ReactNode } from "react";
import styles from "./Etiquette.module.css";

export type GenreEtiquette =
  "contient" | "traces" | "eviter" | "regime" | "verifiee" | "attention" | "pratique" | "touche";

/**
 * L'étiquette du site (planche F16) : un dessin et un mot. Dans un bouton ou un lien, lui donner la
 * classe `bouton` du même module (zone tactile de 44 px, état choisi par `aria-pressed`).
 */
export function Etiquette({
  genre,
  picto,
  children,
}: {
  genre: GenreEtiquette;
  picto?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className={styles.etiquette} data-genre={genre}>
      {picto}
      {children}
    </span>
  );
}
