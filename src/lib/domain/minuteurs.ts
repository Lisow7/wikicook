/**
 * Minuteurs du mode cuisine (SPEC CA3.3).
 *
 * Module pur : l'heure courante est toujours passée en paramètre, ce qui rend les calculs testables.
 * Un minuteur en marche retient son **heure de fin**, pas un compte à rebours : il reste juste
 * quand le téléphone met la page en veille, ou après un rechargement.
 */

export const MINUTE = 60_000;
/** Durée maximale d'un minuteur : 12 h (une cuisson très longue, un pain, un confit). */
export const DUREE_MAX = 12 * 60 * MINUTE;
/** Au-delà de ce temps après la fin, la sonnerie s'arrête seule. */
export const SONNERIE_MAX = 2 * MINUTE;
/** Nombre de minuteurs en même temps : au-delà, l'écran n'est plus lisible. */
export const MINUTEURS_MAX = 6;

export interface Minuteur {
  id: string;
  /** Numéro de l'étape liée (0 pour un minuteur libre). */
  etape: number;
  libelle: string;
  /** Durée demandée, en millisecondes. */
  duree: number;
  /** En marche : heure de fin (ms depuis 1970). En pause : null. */
  fin: number | null;
  /** En pause : temps restant au moment de la pause. */
  resteEnPause: number;
  /** La sonnerie a été arrêtée par la personne (ou s'est arrêtée seule). */
  arrete: boolean;
}

export type EtatMinuteur = "en_cours" | "pause" | "sonne" | "fini";

export function creerMinuteur(
  id: string,
  etape: number,
  libelle: string,
  duree: number,
  maintenant: number,
): Minuteur {
  if (!Number.isFinite(duree) || duree <= 0 || duree > DUREE_MAX) {
    throw new RangeError("Durée de minuteur invalide.");
  }
  return { id, etape, libelle, duree, fin: maintenant + duree, resteEnPause: 0, arrete: false };
}

/** Temps restant, jamais négatif. */
export function restant(m: Minuteur, maintenant: number): number {
  if (m.fin === null) return m.resteEnPause;
  return Math.max(0, m.fin - maintenant);
}

export function etat(m: Minuteur, maintenant: number): EtatMinuteur {
  if (m.fin === null) return "pause";
  if (maintenant < m.fin) return "en_cours";
  if (m.arrete || maintenant - m.fin >= SONNERIE_MAX) return "fini";
  return "sonne";
}

export function mettreEnPause(m: Minuteur, maintenant: number): Minuteur {
  if (m.fin === null || maintenant >= m.fin) return m;
  return { ...m, fin: null, resteEnPause: m.fin - maintenant };
}

export function reprendre(m: Minuteur, maintenant: number): Minuteur {
  if (m.fin !== null) return m;
  return { ...m, fin: maintenant + m.resteEnPause, resteEnPause: 0 };
}

/** « + 1 min » : repart pour une minute depuis maintenant si le minuteur a fini. */
export function ajouter(m: Minuteur, duree: number, maintenant: number): Minuteur {
  if (m.fin === null) return { ...m, resteEnPause: Math.min(DUREE_MAX, m.resteEnPause + duree) };
  const base = Math.max(m.fin, maintenant);
  return { ...m, fin: Math.min(maintenant + DUREE_MAX, base + duree), arrete: false };
}

export function arreterSonnerie(m: Minuteur): Minuteur {
  return { ...m, arrete: true };
}

/** Le prochain instant où un minuteur finit, pour programmer une seule alerte. */
export function prochaineFin(minuteurs: readonly Minuteur[], maintenant: number): number | null {
  const fins = minuteurs.flatMap((m) => (m.fin !== null && m.fin > maintenant ? [m.fin] : []));
  return fins.length ? Math.min(...fins) : null;
}

/** « 04:12 », « 1:05:00 » : chiffres seulement, arrondis à la seconde supérieure. */
export function ecrireDuree(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const deux = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${deux(min)}:${deux(s)}` : `${deux(min)}:${deux(s)}`;
}

/** Relit des minuteurs gardés sur l'appareil : toute donnée inattendue est écartée. */
export function minuteursValides(valeur: unknown): Minuteur[] {
  if (!Array.isArray(valeur)) return [];
  return valeur
    .filter((m): m is Minuteur => {
      if (typeof m !== "object" || m === null) return false;
      const x = m as Record<string, unknown>;
      return (
        typeof x.id === "string" &&
        x.id.length <= 40 &&
        typeof x.etape === "number" &&
        Number.isInteger(x.etape) &&
        x.etape >= 0 &&
        typeof x.libelle === "string" &&
        x.libelle.length <= 80 &&
        typeof x.duree === "number" &&
        x.duree > 0 &&
        x.duree <= DUREE_MAX &&
        (x.fin === null || (typeof x.fin === "number" && Number.isFinite(x.fin))) &&
        typeof x.resteEnPause === "number" &&
        x.resteEnPause >= 0 &&
        x.resteEnPause <= DUREE_MAX &&
        typeof x.arrete === "boolean"
      );
    })
    .slice(0, MINUTEURS_MAX);
}
