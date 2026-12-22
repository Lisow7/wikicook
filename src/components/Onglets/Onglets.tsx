"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Onglets.module.css";

export type Onglet = {
  id: string;
  titre: string;
  contenu: ReactNode;
  /** Chiffre affiché au-dessus du titre (nombre d'éléments, numéro de section). */
  nombre?: number | string;
};

type Props = {
  /** Nom de l'ensemble, lu par les lecteurs d'écran (« Recette »). */
  libelle: string;
  onglets: readonly Onglet[];
  initial?: string;
  /**
   * Dès 600 px de large, les panneaux s'affichent côte à côte et la liste d'onglets disparaît
   * (fiche recette, CA1.2). Chaque panneau doit alors porter son propre titre.
   */
  colonnes?: boolean;
};

/**
 * Onglets accessibles (motif « Tabs » du guide ARIA APG, activation automatique) :
 * flèches gauche/droite, Début et Fin pour changer d'onglet ; Tab pour entrer dans le panneau.
 */
export function Onglets({ libelle, onglets, initial, colonnes = false }: Props) {
  const base = useId();
  const [actif, setActif] = useState(initial ?? onglets[0]?.id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function aller(index: number) {
    const cible = onglets[(index + onglets.length) % onglets.length];
    if (!cible) return;
    setActif(cible.id);
    refs.current[cible.id]?.focus();
  }

  function clavier(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const actions: Record<string, () => void> = {
      ArrowRight: () => aller(index + 1),
      ArrowLeft: () => aller(index - 1),
      Home: () => aller(0),
      End: () => aller(onglets.length - 1),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  return (
    <div className={colonnes ? styles.colonnes : undefined}>
      <div role="tablist" aria-label={libelle} className={styles.liste}>
        {onglets.map((o, i) => {
          const selectionne = o.id === actif;
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[o.id] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-onglet-${o.id}`}
              aria-selected={selectionne}
              aria-controls={`${base}-panneau-${o.id}`}
              tabIndex={selectionne ? 0 : -1}
              className={styles.onglet}
              onClick={() => setActif(o.id)}
              onKeyDown={(e) => clavier(e, i)}
            >
              {o.nombre !== undefined && <span className={styles.nombre}>{o.nombre}</span>}
              <span className={styles.titre}>{o.titre}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.panneaux}>
        {onglets.map((o) => (
          <div
            key={o.id}
            role="tabpanel"
            id={`${base}-panneau-${o.id}`}
            aria-labelledby={`${base}-onglet-${o.id}`}
            tabIndex={0}
            hidden={o.id !== actif}
            className={styles.panneau}
          >
            {o.contenu}
          </div>
        ))}
      </div>
    </div>
  );
}
