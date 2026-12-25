import type { Changement } from "@/lib/domain/edition";

/** Ce que renvoie GET /api/relecture (boîte « À faire »). */

/** La personne conteste un premier refus. */
export interface Contestation {
  texte: string;
  conteste_le: string;
  premier_motif: string | null;
  decide_le: string;
}

export interface Proposition {
  id: string;
  region: string;
  slug: string;
  titre: string;
  auteur: string;
  motif: string;
  categories: string[];
  alertes: { code: string; detail: string }[];
  urgence: number;
  statut: "pending" | "asked";
  cree_le: string;
  a_jour: boolean;
  a_moi: boolean;
  changements: Changement[];
  contestation?: Contestation;
}

export interface Signalement {
  id: string;
  code: string;
  genre: "error" | "illegal";
  region: string | null;
  slug: string | null;
  titre: string | null;
  cible: string;
  type: string;
  ecrit: string | null;
  juste: string | null;
  comment: string[];
  explication: string | null;
  nom: string | null;
  email: string | null;
  bandeau: boolean;
  statut: "received" | "in_progress";
  cree_le: string;
  contestation?: Contestation;
}

/** Une recette demandée par des visiteurs : à lire (`pending`), ou déjà à l'ardoise. */
export interface DemandeDeRecette {
  id: string;
  nom: string;
  pays: string | null;
  statut: "pending" | "listed" | "writing";
  voix: number;
  cree_le: string;
  /** La demande de l'ardoise, et la recette en ligne, qui lui ressemblent le plus. */
  proche: string | null;
  proche_nom: string | null;
  recette: string | null;
  recette_nom: string | null;
}

export interface FicheAVerifier {
  version: string;
  region: string;
  slug: string;
  titre: string;
  numero: number;
  sources: number;
  a_moi: boolean;
}

export interface Directe {
  id: string;
  region: string;
  slug: string;
  titre: string;
  auteur: string;
  publiee_le: string;
  version_avant: string;
  actuelle: boolean;
  a_moi: boolean;
  changements: Changement[];
}

export interface Boite {
  propositions: Proposition[];
  signalements: Signalement[];
  fiches: FicheAVerifier[];
  total: number;
  directes: Directe[];
  demandes: DemandeDeRecette[];
}

/** Une fiche dont on choisit la version à remettre en ligne. */
export interface FicheARestaurer {
  region: string;
  slug: string;
  titre: string;
}
