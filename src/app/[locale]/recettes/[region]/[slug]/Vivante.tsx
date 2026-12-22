"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/** L'étiquette touchée et les ingrédients (par `id`) qu'elle concerne. */
export type Choix = { cle: string; ids: readonly string[] } | null;

type Etat = {
  choix: Choix;
  choisir: (choix: Choix) => void;
  /** Personnes affichées en ce moment : « Aux courses » ajoute les quantités sous les yeux. */
  personnes: number;
  changerPersonnes: (n: number) => void;
};

const Contexte = createContext<Etat | null>(null);

/** Ce que les parties interactives de la fiche partagent (étiquettes, ingrédients, actions). */
export function Vivante({ portions, children }: { portions: number; children: ReactNode }) {
  const [choix, choisir] = useState<Choix>(null);
  const [personnes, changerPersonnes] = useState(portions);
  return <Contexte value={{ choix, choisir, personnes, changerPersonnes }}>{children}</Contexte>;
}

export function useFiche(): Etat {
  const etat = useContext(Contexte);
  if (!etat) throw new Error("useFiche hors de <Vivante>");
  return etat;
}
