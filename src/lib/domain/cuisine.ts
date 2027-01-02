/**
 * Déroulé du mode cuisine (SPEC CA3.2) : une étape par écran, numérotée en continu d'un temps à
 * l'autre comme sur la fiche. L'écran 0 est « Avant de commencer », le dernier est la fin.
 * Module pur, testé.
 */

export interface EtapeSource {
  texte: string;
  duree_min?: number;
  note?: string;
}

export interface TempsSource {
  titre: string;
  etapes: readonly EtapeSource[];
}

export interface EtapeCuisine extends EtapeSource {
  /** 1, 2, 3… sur toute la recette. */
  numero: number;
  /** Titre du temps (« Le masala »). */
  temps: string;
  /** Ingrédients cités dans l'étape, dans l'ordre, sans doublon. */
  ingredients: string[];
}

export function deroule(temps: readonly TempsSource[]): EtapeCuisine[] {
  let numero = 0;
  return temps.flatMap((t) =>
    t.etapes.map((e) => {
      numero += 1;
      const ids = [...e.texte.matchAll(/\{([a-z0-9-]+)\}/g)].map((m) => m[1] ?? "");
      return { ...e, numero, temps: t.titre, ingredients: [...new Set(ids)] };
    }),
  );
}

/** Écran affiché : 0 = avant de commencer, 1 à n = étapes, n + 1 = fin. */
export function ecranValide(ecran: number, nombreEtapes: number): number {
  if (!Number.isFinite(ecran)) return 0;
  return Math.min(nombreEtapes + 1, Math.max(0, Math.trunc(ecran)));
}

/**
 * Une durée d'étape peut proposer une variante dans sa note (« en casserole · 8 min en
 * autocuiseur ») : on en tire les choix de minuteur (planche J2, A4).
 */
export interface ChoixMinuteur {
  minutes: number;
  /** Précision affichée sous la durée (« en casserole »), ou vide. */
  precision: string;
}

export function choixMinuteurs(etape: EtapeSource): ChoixMinuteur[] {
  if (etape.duree_min === undefined) return [];
  const parties = (etape.note ?? "")
    .split("·")
    .map((p) => p.trim())
    .filter(Boolean);
  const principal: ChoixMinuteur = { minutes: etape.duree_min, precision: "" };
  const autres: ChoixMinuteur[] = [];
  for (const p of parties) {
    const m = p.match(/^(\d+)\s*min\s+(.+)$/);
    if (m) autres.push({ minutes: Number(m[1]), precision: m[2] ?? "" });
    else if (!principal.precision) principal.precision = p;
  }
  const choix = autres.filter((a) => a.minutes > 0 && a.minutes <= 720);
  // Une précision sert à choisir : avec une seule durée, la note se lit déjà au-dessus.
  return choix.length > 0 ? [principal, ...choix] : [{ ...principal, precision: "" }];
}

/**
 * Le repère sensoriel d'une étape, pour l'alerte d'un minuteur (« Vérifiez : les tomates
 * fondent en sauce »). Les étapes s'écrivent « …, jusqu’à ce que <repère>. » (charte des fiches).
 */
export function repere(texte: string): string | null {
  const m = texte.match(/(?:jusqu[’']à ce qu(?:e |[’'])|\buntil )([^.;]+?)(?:[.;]|$)/i);
  return m?.[1] ? m[1].trim() : null;
}

/** Le matériel, sur une ligne : « Cocotte, saladier, passoire ». */
export function enListe(mots: readonly string[]): string {
  const ligne = mots.join(", ");
  return ligne.charAt(0).toLocaleUpperCase("fr") + ligne.slice(1);
}
