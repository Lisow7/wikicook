import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import styles from "./Ligne.module.css";

export type Region =
  | "europe"
  | "mediterranee"
  | "moyen-orient"
  | "afrique"
  | "asie-du-sud"
  | "asie-de-l-est"
  | "asie-du-sud-est"
  | "ameriques";

type Props = {
  /** Adresse interne, traduite selon la langue (voir src/i18n/routing.ts). */
  href: ComponentProps<typeof Link>["href"];
  titre: ReactNode;
  /** Repères en chasse fixe (« Inde · 45 min · facile »). */
  detail?: ReactNode;
  /** Trait de couleur de la région à gauche (fiches recettes). */
  region?: Region;
  /** Note de 1 à 5 ; `libelle` est lu à la place des étoiles (« 4 étoiles sur 5 »). */
  etoiles?: { valeur: number; libelle: string };
  /** Note personnelle (carnet), sous un filet safran. */
  note?: ReactNode;
};

/** Ligne de liste cliquable (planche WK-00-composants). Toute la ligne est la zone tactile. */
export function Ligne({ href, titre, detail, region, etoiles, note }: Props) {
  const plein = etoiles ? Math.max(0, Math.min(5, Math.round(etoiles.valeur))) : 0;
  return (
    <li className={styles.ligne}>
      <Link
        href={href}
        className={[styles.lien, region && styles.avecRegion].filter(Boolean).join(" ")}
        style={
          region ? ({ "--couleur-region": `var(--region-${region})` } as CSSProperties) : undefined
        }
      >
        <span className={styles.textes}>
          <span className={styles.titre}>{titre}</span>
          {etoiles && (
            <span className={styles.etoiles} role="img" aria-label={etoiles.libelle}>
              {"★".repeat(plein)}
              <span className={styles.etoilesVides}>{"★".repeat(5 - plein)}</span>
            </span>
          )}
          {detail && <span className={styles.detail}>{detail}</span>}
          {note && <span className={styles.note}>{note}</span>}
        </span>
        <span className={styles.chevron} aria-hidden="true">
          ›
        </span>
      </Link>
    </li>
  );
}

/** Liste de lignes séparées par un filet. */
export function Lignes({ children, libelle }: { children: ReactNode; libelle?: string }) {
  return (
    <ul className={styles.lignes} aria-label={libelle}>
      {children}
    </ul>
  );
}
