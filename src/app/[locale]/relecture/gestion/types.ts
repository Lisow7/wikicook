import type { EtatContributions, MotifRetrait, MotifSuspension } from "@/lib/domain/gestion";

/** Ce que renvoie GET /api/relecture/gestion, selon `vue`. */

export interface Resume {
  contributions: EtatContributions;
  annonce: { fr: string; en: string; lien: string | null; fin: string } | null;
  suspendus: number;
  recettes: number;
  versions: number;
}

export interface CompteResume {
  id: string;
  pseudo: string;
  cree_le: string;
  suspendu: boolean;
  fin: string | null;
  averti_le: string | null;
}

export interface MesureDuCompte {
  id: string;
  genre: "warning" | "suspension" | "rename" | "hidden" | "withdrawn";
  motif: MotifSuspension | MotifRetrait | null;
  message: string | null;
  le: string;
  lue: boolean;
  fin: string | null;
  levee_le: string | null;
  titre: string | null;
  numero: number | null;
}

export interface Compte {
  id: string;
  pseudo: string;
  role: "member" | "reviewer" | "admin";
  langue: string | null;
  cree_le: string;
  modifications: number;
  refusees: number;
  refusees_depuis: string | null;
  refusees_jusqu_au: string | null;
  en_attente: number;
  suspendu: boolean;
  mesures: MesureDuCompte[];
}

export interface Ecrit {
  genre: "version" | "proposition" | "signalement" | "demande";
  id: string;
  region: string | null;
  slug: string | null;
  titre: string;
  numero: number | null;
  texte: string;
  statut: string;
  le: string;
}

export interface Retire {
  genre: "recette" | "version";
  id: string;
  region: string;
  slug: string;
  titre: string;
  numero: number | null;
  motif: MotifRetrait;
  le: string;
}

export interface LigneDuJournal {
  id: number;
  le: string;
  acteur: string | null;
  action: string;
  cible: string | null;
  details: Record<string, unknown> | null;
}
