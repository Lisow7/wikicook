import type { ComponentProps } from "react";
import styles from "./Bouton.module.css";

/**
 * Variantes de la planche WK-00-composants :
 * - principal : aplat safran, flèche dans un carré encre (1 seul par écran) ;
 * - plein : aplat encre ;
 * - secondaire : contour encre ;
 * - discret : lien (texte souligné).
 */
export type VarianteBouton = "principal" | "plein" | "secondaire" | "discret";

type Props = ComponentProps<"button"> & {
  variante?: VarianteBouton;
  /** Occupe toute la largeur (barres d'action, grilles). */
  pleineLargeur?: boolean;
};

/** Bouton d'action. Pour aller vers une autre page, utiliser un lien, pas un bouton. */
export function Bouton({
  variante = "secondaire",
  pleineLargeur = false,
  className,
  type = "button",
  children,
  ...props
}: Props) {
  const classes = [styles.bouton, styles[variante], pleineLargeur && styles.plein100, className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type} className={classes} {...props}>
      {children}
      {variante === "principal" && (
        <span className={styles.fleche} aria-hidden="true">
          →
        </span>
      )}
    </button>
  );
}
