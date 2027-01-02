"use client";

import type { ReactNode } from "react";
import base from "@/components/Etiquette/Etiquette.module.css";
import styles from "./Etiquettes.module.css";
import { useFiche } from "./Vivante";

type Explication = {
  cle: string;
  texte: ReactNode;
  /** Ingrédients concernés, allumés dans la liste. */
  ids: string[];
};

export type GroupeEtiquettes = {
  titre: string;
  /** L'étiquette et son explication sont dessinées par le serveur ; `pasPour` : voir table.css. */
  liste: (Explication & { etiquette: ReactNode; pasPour?: string })[];
};

/** Bouton (« Pas pour votre table », « Avec de l'alcool ») : ouvre l'explication et y descend. */
export function QueFaire({
  cle,
  ids,
  className,
  children,
}: {
  cle: string;
  ids: string[];
  className?: string;
  children: ReactNode;
}) {
  const { choisir } = useFiche();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        choisir({ cle, ids });
        requestAnimationFrame(() =>
          document.getElementById("explication")?.scrollIntoView({ block: "center" }),
        );
      }}
    >
      {children}
    </button>
  );
}

/**
 * Allergènes et points d'attention (planche F16, B1 et B2) : toucher une étiquette l'explique
 * juste en dessous et allume les ingrédients en cause ; la toucher encore referme.
 */
export function Etiquettes({
  groupes,
  regimes,
}: {
  groupes: GroupeEtiquettes[];
  regimes: Explication[];
}) {
  const { choix, choisir } = useFiche();
  const ouverte = [...groupes.flatMap((g) => g.liste), ...regimes].find(
    (e) => e.cle === choix?.cle,
  );
  return (
    <>
      {groupes.map((g) => (
        <div key={g.titre} role="group" aria-label={g.titre} className={styles.groupe}>
          <p aria-hidden="true">{g.titre}</p>
          <ul className={base.liste}>
            {g.liste.map((e) => (
              <li key={e.cle} data-pas-pour={e.pasPour}>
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
      <div aria-live="polite" id="explication">
        {ouverte && <div className={styles.explication}>{ouverte.texte}</div>}
      </div>
    </>
  );
}
