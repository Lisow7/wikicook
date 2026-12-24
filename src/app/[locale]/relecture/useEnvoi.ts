"use client";

import { createContext, useContext } from "react";
import { envoyer } from "@/lib/compte/client";

/**
 * La même boîte sert pour de vrai et dans le bac à sable : seul change l'endroit où part une
 * décision. Dans le bac à sable, rien ne quitte la page.
 */
interface Envoi {
  essai: boolean;
  envoyer: typeof envoyer;
}

export const ContexteEnvoi = createContext<Envoi>({ essai: false, envoyer });

export const useEnvoi = () => useContext(ContexteEnvoi);
