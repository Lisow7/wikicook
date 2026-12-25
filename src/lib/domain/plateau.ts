/**
 * Le plateau tournant de l'accueil : huit places en cercle, un nombre quelconque de plats.
 * `position` avance de 1 par plat et n'a pas de fin : le plateau tourne dans les deux sens.
 */
export const PLACES = 8;

/** Reste toujours positif : -1 plat depuis le premier donne le dernier. */
export const boucler = (rang: number, total: number) => ((rang % total) + total) % total;

/** Rang du plat posé sur une place : celui qui passe devant au plus près de la position. */
export const rangSurPlace = (place: number, position: number) =>
  place + PLACES * Math.round((position - place) / PLACES);

/** Taille d'un plat : entière devant, réduite dès qu'il s'éloigne d'une place. */
export const tailleSurPlace = (rang: number, position: number) =>
  1 - 0.38 * Math.min(1, Math.abs(rang - position));

/** Numéro du jour, le même pour tout le monde (heure universelle). */
export const jourDe = (date: Date) => Math.floor(date.getTime() / 86_400_000);

/**
 * L'ordre du jour : une région différente à chaque plat, et un premier plat qui change tous les
 * jours. Le même jour donne toujours le même ordre.
 */
export function ordreDuJour<T extends { region: string }>(plats: readonly T[], jour: number): T[] {
  const decaler = <U>(liste: U[]) => {
    const debut = boucler(jour, liste.length);
    return [...liste.slice(debut), ...liste.slice(0, debut)];
  };
  const parRegion = new Map<string, T[]>();
  for (const p of plats) parRegion.set(p.region, [...(parRegion.get(p.region) ?? []), p]);
  if (parRegion.size === 0) return [];
  const regions = decaler([...parRegion.values()].map(decaler));
  const tours = Math.max(...regions.map((r) => r.length));
  return Array.from({ length: tours }, (_, i) =>
    regions.flatMap((r) => (i < r.length ? [r[i]!] : [])),
  ).flat();
}

/** « Des épices frites. Puis versées… » → « Des épices frites. » */
export const premierePhrase = (texte: string) => /^[^]+?[.!?](?=\s|$)/.exec(texte)?.[0] ?? texte;
