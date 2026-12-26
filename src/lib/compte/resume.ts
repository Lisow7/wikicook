/** « Mon compte » et ses pages : ce que renvoie /api/compte/resume, lu une fois par page. */
import { retenirCompte } from "@/lib/appareil/initiale";
import type { MaMesure } from "@/lib/domain/gestion";

export type Chiffres = {
  favoris: number;
  collections: number;
  cuisines: number;
  publiees: number;
  attente: number;
  signalements: number;
  notes: number;
};

export type Connexion = {
  id: string;
  fournisseur: string;
  email: string | null;
  retirable: boolean;
  /** L'adresse du compte si on retire cette connexion. */
  adresseApres: string | null;
};

export type Resume = {
  nom: string;
  creeLe: string;
  email: string | null;
  emails: number;
  seulAdmin: boolean;
  chiffres: Chiffres | null;
  /** Le nom a été changé par l'administrateur, et la personne n'en a pas encore choisi d'autre. */
  renomme?: MaMesure | null;
  connexions: Connexion[];
};

/** `absent` : pas connecté ; `profil` : compte pas encore terminé (case « 15 ans ») ; `panne`. */
export type EtatResume =
  { etape: "lecture" | "absent" | "profil" | "panne" } | { etape: "pret"; resume: Resume };

export async function lireResume(): Promise<EtatResume> {
  try {
    const r = await fetch("/api/compte/resume", { credentials: "same-origin", cache: "no-store" });
    if (r.status === 401) {
      retenirCompte(null);
      return { etape: "absent" };
    }
    if (r.status === 403) return { etape: "profil" };
    if (!r.ok) return { etape: "panne" };
    const resume = (await r.json()) as Resume;
    retenirCompte(resume.nom);
    return { etape: "pret", resume };
  } catch {
    return { etape: "panne" };
  }
}

/**
 * Le mot de la page suivante (« Votre nom est enregistré. »), dit une fois en arrivant sur « Mon
 * compte ». Gardé en mémoire seulement : recharger la page l'oublie.
 */
export type Annonce = "nom" | "adresse" | "adressePrevenue";
let annonce: Annonce | null = null;

export function annoncer(a: Annonce): void {
  annonce = a;
}

export function lireAnnonce(): Annonce | null {
  const a = annonce;
  annonce = null;
  return a;
}
