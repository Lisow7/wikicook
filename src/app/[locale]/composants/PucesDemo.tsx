"use client";

import { useState } from "react";
import { Puce } from "@/components";
import styles from "./page.module.css";

type Props = {
  libelle: string;
  puces: string[];
  /** Puce retirable de démonstration : texte visible et libellé accessible. */
  retirable: { texte: string; libelle: string };
  /** Puce d'action (« + Ajouter »). */
  action: string;
};

export function PucesDemo({ libelle, puces, retirable, action }: Props) {
  const [actives, setActives] = useState<string[]>([puces[0] ?? ""]);
  const [retiree, setRetiree] = useState(false);
  const basculer = (p: string) =>
    setActives((a) => (a.includes(p) ? a.filter((x) => x !== p) : [...a, p]));

  return (
    <div role="group" aria-label={libelle} className={styles.rangee}>
      {puces.map((p) => (
        <Puce key={p} active={actives.includes(p)} onClick={() => basculer(p)}>
          {p}
        </Puce>
      ))}
      {!retiree && (
        <Puce retirable aria-label={retirable.libelle} onClick={() => setRetiree(true)}>
          {retirable.texte}
        </Puce>
      )}
      <Puce onClick={() => setRetiree(false)}>{action}</Puce>
    </div>
  );
}
