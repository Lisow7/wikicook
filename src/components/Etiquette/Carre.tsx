import type { CSSProperties } from "react";
import styles from "./Etiquette.module.css";

/** Le carré de couleur d'une région, devant un nom de recette ou de région. */
export function Carre({ region }: { region: string }) {
  return (
    <span
      aria-hidden="true"
      className={styles.region}
      style={{ "--couleur-region": `var(--region-${region})` } as CSSProperties}
    />
  );
}
