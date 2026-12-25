/**
 * « Mes données » (RGPD) : tout réunir, puis en faire un fichier. Deux formes : une page à lire, et un
 * JSON complet pour un autre site. Le fichier est fabriqué sur l'appareil : le régime et les
 * allergies, qui n'en sortent jamais, y sont donc aussi, pour la personne seule.
 */
import { lireAppareil } from "@/lib/appareil/vider";

export type DonneesCompte = {
  incomplet?: boolean;
  compte?: Record<string, unknown>;
  profil?: Record<string, unknown> | null;
  [rubrique: string]: unknown;
};

export type MesDonnees = {
  format: "wikicook-donnees";
  version: 2;
  exporteLe: string;
  appareil: Record<string, unknown>;
  compte: DonneesCompte | null;
};

/** Null si la base ne répond pas : mieux vaut pas de fichier qu'un fichier incomplet sans le dire. */
export async function reunirDonnees(): Promise<MesDonnees | null> {
  let compte: DonneesCompte | null = null;
  try {
    const r = await fetch("/api/compte/donnees", { credentials: "same-origin", cache: "no-store" });
    // 401 : pas de compte, il n'y a que l'appareil.
    if (r.ok) compte = (await r.json()) as DonneesCompte;
    else if (r.status !== 401) return null;
  } catch {
    return null;
  }
  return {
    format: "wikicook-donnees",
    version: 2,
    exporteLe: new Date().toISOString(),
    appareil: await lireAppareil(),
    compte,
  };
}

export function enregistrerFichier(contenu: string, type: string, nom: string): void {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nom;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
