/**
 * Appels du navigateur vers nos routes /api/compte (CA8). Aucune bibliothèque Supabase côté
 * navigateur : la session vit dans des cookies HttpOnly que seul notre serveur lit.
 */

import { retenirCompte } from "@/lib/appareil/initiale";

export interface EtatCompte {
  connecte: boolean;
  profil?: boolean;
  pseudo?: string | null;
  relecteur?: boolean;
  nomPropose?: string;
  fournisseur?: string | null;
  email?: string | null;
  /** La base ne répond pas : on ne sait pas si la personne est connectée. */
  indisponible?: boolean;
}

/** L'état du compte, ou `null` hors connexion. */
export async function lireCompte(): Promise<EtatCompte | null> {
  try {
    const r = await fetch("/api/compte", { credentials: "same-origin", cache: "no-store" });
    if (!r.ok) return { connecte: false, indisponible: true };
    const compte = (await r.json()) as EtatCompte;
    if (!compte.indisponible)
      retenirCompte(compte.connecte ? compte.pseudo || compte.nomPropose || "" : null);
    return compte;
  } catch {
    return null;
  }
}

/** Ce que nos routes peuvent répondre : chacune ne remplit que ce qui la concerne. */
export interface Reponse {
  statut: number;
  erreur?: string;
  /** Adresse changée : l'e-mail à l'ancienne adresse est parti. */
  prevenue?: boolean;
  /** Ajouter une connexion : la page de Google ou de Discord où aller. */
  aller?: string;
  /** Compte supprimé : l'e-mail de confirmation est parti. */
  courriel?: boolean;
}

/**
 * POST JSON vers une route du compte ; renvoie le corps et le statut HTTP (0 hors connexion).
 * `survit` : l'envoi va au bout même si la page se ferme juste après.
 */
export async function envoyer(
  route: string,
  corps: unknown = {},
  survit = false,
): Promise<Reponse> {
  try {
    const r = await fetch(route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
      credentials: "same-origin",
      keepalive: survit,
    });
    const lu = (await r.json().catch(() => ({}))) as Reponse;
    return { ...lu, statut: r.status };
  } catch {
    return { statut: 0 };
  }
}

/** « Google », « Discord », ou le nom brut du fournisseur. */
export function nomFournisseur(fournisseur: string | null | undefined): string {
  if (fournisseur === "google") return "Google";
  if (fournisseur === "discord") return "Discord";
  return fournisseur ?? "";
}
