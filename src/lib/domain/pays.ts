/**
 * Les pays d'une recette. Son champ `origine` mélange pays, régions et villes (« Inde, Pendjab ») :
 * seuls les noms de pays servent à filtrer. La liste vient du moteur JavaScript (données Unicode),
 * dans la langue de la page : rien à tenir à jour ici, sauf les noms qu'il écrit autrement.
 */
import type { Langue } from "../contenu/regions.ts";

/** Noms courants que la liste Unicode ne connaît pas, ou sous un autre nom. */
const AUTRES_NOMS = [
  "Angleterre",
  "Écosse",
  "Pays de Galles",
  "Palestine",
  "Birmanie",
  "Congo",
  "Corée",
  "Korea",
  "Tibet",
  "England",
  "Scotland",
  "Wales",
  "Burma",
  "Turkey",
  "Ivory Coast",
  "Czech Republic",
];

/** « Viêt Nam » et « Vietnam » : la même clé. */
const cle = (nom: string) =>
  nom
    .normalize("NFD")
    .replace(/[^\p{L}]/gu, "")
    .toLowerCase();

const connus = new Map<Langue, Set<string>>();

function lesPays(langue: Langue): Set<string> {
  const deja = connus.get(langue);
  if (deja) return deja;
  const noms = new Set(AUTRES_NOMS.map(cle));
  const alphabet = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  for (const style of ["long", "short"] as const) {
    const unicode = new Intl.DisplayNames([langue], { type: "region", style, fallback: "none" });
    for (const a of alphabet) {
      for (const b of alphabet) {
        const nom = unicode.of(a + b);
        if (nom) noms.add(cle(nom));
      }
    }
  }
  connus.set(langue, noms);
  return noms;
}

/** Les pays cités dans l'origine d'une recette, dans le même ordre ; vide si aucun n'est reconnu. */
export function paysDe(origine: readonly string[], langue: Langue): string[] {
  const noms = lesPays(langue);
  return origine.filter((o) => noms.has(cle(o)));
}
