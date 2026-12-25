/**
 * Forme de recherche d'un texte : minuscules, sans accents ni ligatures, ponctuation en espaces.
 * Doit donner le même résultat que `public.normaliser()` en base (testé des deux côtés).
 */
export function normaliser(valeur: string): string {
  return valeur
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("æ", "ae")
    .replaceAll("ß", "ss")
    .replaceAll("ø", "o")
    .replaceAll("ł", "l")
    .replaceAll("đ", "d")
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
