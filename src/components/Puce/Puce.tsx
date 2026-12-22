import type { ComponentProps } from "react";
import styles from "./Puce.module.css";

type Props = Omit<ComponentProps<"button">, "aria-pressed"> & {
  /** Filtre à bascule : actif ou non, annoncé par les lecteurs d'écran. Absent pour une puce d'action. */
  active?: boolean;
  /** Puce retirable : affiche « × » ; le libellé accessible doit dire « Retirer … ». */
  retirable?: boolean;
};

/** Puce (planche WK-00-composants) : filtre actif/inactif, retirable (×) ou action (+ Ajouter). */
export function Puce({ active, retirable, className, type = "button", children, ...props }: Props) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={[styles.puce, active && styles.active, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
      {retirable && (
        <span className={styles.croix} aria-hidden="true">
          ×
        </span>
      )}
    </button>
  );
}
