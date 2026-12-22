import type { ReactNode } from "react";
import { Dessin } from "../Navigation/Dessin";
import styles from "./Guet.module.css";

/** Ce qu'il faut guetter dans une étape, sur sa propre ligne (fiche et mode cuisine). */
export function Guet({ children }: { children: ReactNode }) {
  return (
    <span className={styles.guet}>
      <Dessin>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
      </Dessin>
      <span>{children}</span>
    </span>
  );
}
