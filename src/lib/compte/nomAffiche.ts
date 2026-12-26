import { envoyer } from "./client";

export type ErreurNom = "pseudo" | "reserve" | "trop" | "suspendu" | "panne";

const CONNUES: readonly string[] = ["pseudo", "reserve", "trop", "suspendu"];

/** Enregistre un nouveau nom : null si c'est fait, `connexion` s'il faut se reconnecter. */
export async function changerNom(nom: string): Promise<ErreurNom | "connexion" | null> {
  if (!nom.trim()) return "pseudo";
  const r = await envoyer("/api/compte/nom", { nom });
  if (r.statut === 200) return null;
  if (r.statut === 401) return "connexion";
  return CONNUES.includes(r.erreur ?? "") ? (r.erreur as ErreurNom) : "panne";
}
