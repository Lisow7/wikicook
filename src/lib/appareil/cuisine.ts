/**
 * Recette en cours, gardée sur l'appareil (SPEC CA3.5) : rien n'est envoyé au serveur.
 * Une seule recette en cours à la fois. Ce qu'on relit est vérifié champ par champ, car
 * le stockage du navigateur peut contenir n'importe quoi.
 */
import { minuteursValides, type Minuteur } from "@/lib/domain/minuteurs";
import { ecrire, lire } from "./stockage";
import { personnesValides } from "./table";

const CLE = "cuisine";
const CLE_REGLAGES = "cuisine-reglages";

/** Une recette en cours depuis plus de 2 jours n'est plus proposée à la reprise. */
const DUREE_DE_VIE = 2 * 24 * 60 * 60 * 1000;

export interface RecetteEnCours {
  /** Identifiant de la fiche : « asie-du-sud/dal-tadka ». */
  fiche: string;
  titre: string;
  /** Adresse de la page « Cuisiner », pour reprendre. */
  adresse: string;
  ecran: number;
  /** Nombre d'étapes de la recette (l'écran total + 1 est la fin). */
  total: number;
  personnes: number;
  /** Ingrédients cochés, « numéro d'étape:identifiant ». */
  coches: string[];
  minuteurs: Minuteur[];
  majLe: number;
}

export interface ReglagesCuisine {
  lireEnArrivant: boolean;
  installationRefusee: boolean;
}

const texteCourt = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.length > 0 && v.length <= max;

export function recetteValide(valeur: unknown, maintenant: number): RecetteEnCours | null {
  if (typeof valeur !== "object" || valeur === null) return null;
  const v = valeur as Record<string, unknown>;
  const personnes = personnesValides(v.personnes);
  if (
    !texteCourt(v.fiche, 120) ||
    !texteCourt(v.titre, 120) ||
    // Une adresse interne seulement : jamais un lien vers un autre site.
    !texteCourt(v.adresse, 200) ||
    !/^\/(fr|en)\/[a-z0-9/-]+$/.test(v.adresse) ||
    typeof v.ecran !== "number" ||
    !Number.isInteger(v.ecran) ||
    v.ecran < 0 ||
    typeof v.total !== "number" ||
    !Number.isInteger(v.total) ||
    v.total < 1 ||
    v.ecran > v.total + 1 ||
    personnes === null ||
    typeof v.majLe !== "number" ||
    maintenant - v.majLe > DUREE_DE_VIE
  ) {
    return null;
  }
  const coches = Array.isArray(v.coches)
    ? v.coches.filter((c): c is string => texteCourt(c, 80)).slice(0, 300)
    : [];
  return {
    fiche: v.fiche,
    titre: v.titre,
    adresse: v.adresse,
    ecran: v.ecran,
    total: v.total,
    personnes,
    coches,
    minuteurs: minuteursValides(v.minuteurs),
    majLe: v.majLe,
  };
}

export async function lireRecetteEnCours(): Promise<RecetteEnCours | null> {
  return recetteValide(await lire(CLE), Date.now());
}

export function garderRecetteEnCours(recette: RecetteEnCours): Promise<boolean> {
  return ecrire(CLE, recette);
}

export function oublierRecetteEnCours(): Promise<boolean> {
  return ecrire(CLE, null);
}

export async function lireReglagesCuisine(): Promise<ReglagesCuisine> {
  const v = await lire(CLE_REGLAGES);
  const r = typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
  return {
    lireEnArrivant: r.lireEnArrivant === true,
    installationRefusee: r.installationRefusee === true,
  };
}

export async function changerReglagesCuisine(changement: Partial<ReglagesCuisine>) {
  return ecrire(CLE_REGLAGES, { ...(await lireReglagesCuisine()), ...changement });
}
