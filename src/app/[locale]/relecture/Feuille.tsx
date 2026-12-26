"use client";

import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from "react";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";

/** À poser sur un bouton ou un formulaire de la feuille : le focus revient à ce qui l'a ouverte. */
export const clore = (e: SyntheticEvent<HTMLElement>) => e.currentTarget.closest("dialog")?.close();

/** Une feuille qui monte du bas (téléphone) ou s'ouvre au centre (ordinateur). Échap la ferme. */
export function Feuille({
  titre,
  aide,
  fermer,
  children,
}: {
  titre: string;
  aide?: string;
  fermer: () => void;
  children: ReactNode;
}) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const tete = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useEffect(() => {
    const d = dialogue.current;
    if (d && !d.open) d.showModal();
    // Une autre question dans la même feuille : la lecture reprend à son titre.
    else tete.current?.focus();
  }, [titre]);

  return (
    <dialog
      ref={dialogue}
      className={`${styles.feuille} ${r.feuille}`}
      aria-labelledby={id}
      onClose={fermer}
      onClick={(e) => e.target === dialogue.current && dialogue.current?.close()}
    >
      <h2 ref={tete} id={id} tabIndex={-1} className={styles.titreFeuille}>
        {titre}
      </h2>
      {aide ? <p className={styles.aide}>{aide}</p> : null}
      {children}
    </dialog>
  );
}
