"use client";

import type { ReactNode } from "react";
import base from "@/components/Etiquette/Etiquette.module.css";
import styles from "./Etiquettes.module.css";
import { useFiche } from "./Vivante";

export type GroupeEtiquettes = {
  titre: string;
  liste: {
    cle: string;
    /** L'étiquette et son explication, dessinées par le serveur. */
    etiquette: ReactNode;
    texte: ReactNode;
    /** Ingrédients concernés, allumés dans la liste. */
    ids: string[];
  }[];
};

/**
 * Allergènes et points d'attention (planche F16, B1 et B2) : toucher une étiquette l'explique
 * juste en dessous et allume les ingrédients en cause ; la toucher encore referme.
 */
export function Etiquettes({ groupes }: { groupes: GroupeEtiquettes[] }) {
  const { choix, choisir } = useFiche();
  const ouverte = groupes.flatMap((g) => g.liste).find((e) => e.cle === choix?.cle);
  return (
    <>
      {groupes.map((g) => (
        <div key={g.titre} role="group" aria-label={g.titre} className={styles.groupe}>
          <p aria-hidden="true">{g.titre}</p>
          <ul className={base.liste}>
            {g.liste.map((e) => (
              <li key={e.cle}>
                <button
                  type="button"
                  className={base.bouton}
                  aria-pressed={e === ouverte}
                  onClick={() => choisir(e === ouverte ? null : { cle: e.cle, ids: e.ids })}
                >
                  {e.etiquette}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div aria-live="polite">
        {ouverte && <div className={styles.explication}>{ouverte.texte}</div>}
      </div>
    </>
  );
}
