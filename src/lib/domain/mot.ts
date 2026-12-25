/**
 * Étiquettes pratiques d'un mot du lexique (planche F16, C1) : où le ranger et quand l'acheter,
 * lus dans ses textes. La phrase entière reste dans « En pratique » : l'étiquette la résume.
 */
import { normaliser } from "../contenu/lexique.ts";

export const LIEUX = [
  "hors-frigo",
  "frais",
  "congele",
  "placard",
  "sec",
  "bocal",
  "ferme",
  "eau",
] as const;
export type Lieu = (typeof LIEUX)[number];

const SIGNES: Record<Exclude<Lieu, "hors-frigo">, RegExp> = {
  frais: /\bau (refrigerateur|frais)\b|\bin the fridge\b|\bke(ep|pt) cool\b/,
  congele: /\b(congele|congelateur|frozen|freezer|freezes)\b/,
  placard: /\bau placard\b|\bin the cupboard\b/,
  sec: /\bau sec\b|\bke(ep|pt) ([a-z]+ )*dry\b/,
  bocal: /\bbocal\b|\bin a (closed |tightly closed )?jar\b/,
  ferme: /\b(pot|boite|bouteille)( \w+)? fermee?\b|\b(sealed jar|closed (container|bottle))\b/,
  eau: /\bdans un verre d eau\b|\bin a glass of water\b/,
};

/**
 * Deux lieux au plus. Seule la première partie du conseil compte : « Cru, au sec. Cuit, au
 * réfrigérateur. » parle d'abord de ce qu'on achète. « Jamais au réfrigérateur » vaut partout.
 */
export function lieuxDe(conservation: string): Lieu[] {
  const horsFrigo = /\b(pas|jamais) au refrigerateur\b|\b(not|never) in the fridge\b/.test(
    normaliser(conservation),
  );
  const debut = normaliser(conservation.split(/;|\.\s/, 1)[0] ?? "");
  return LIEUX.filter((lieu) => {
    if (lieu === "hors-frigo") return horsFrigo;
    if (lieu === "frais" && horsFrigo) return false;
    return SIGNES[lieu].test(debut);
  }).slice(0, 2);
}

/** « De juillet à septembre. », « D’août à mars. » → « Juillet à septembre », « Août à mars » ; rien si la saison dure toute l'année. */
export function saisonCourte(saison: string): string | null {
  const mois = /^(?:De |D’|From )(\p{L}+ (?:à|to) \p{L}+)\.$/u.exec(saison)?.[1];
  return mois ? mois.charAt(0).toLocaleUpperCase("fr") + mois.slice(1) : null;
}

/**
 * La dose à remplacer, quand elle est la même pour tous les remplacements : elle passe dans le
 * titre (« Remplacer 1 pincée ») au lieu d'être répétée.
 */
export function doseCommune(remplacer: readonly { pour?: string }[]): string | null {
  const doses = new Set(remplacer.flatMap((r) => r.pour ?? []));
  return doses.size === 1 ? ([...doses][0] ?? null) : null;
}

/** Où l'on dit un nom : langues et lieux cités dans `precision`. */
const AILLEURS = new Set([
  "Amériques",
  "Antilles",
  "Inde",
  "La Réunion",
  "Maroc",
  "Pérou",
  "Québec",
  "monde arabe",
  "anglais",
  "arabe",
  "berbère",
  "chinois",
  "espagnol",
  "gujarati",
  "hindi",
  "indonésien",
  "italien",
  "japonais",
  "malais",
  "portugais",
  "tamoul",
  "thaï",
  "vietnamien",
  "yoruba",
  "Americas",
  "Arab world",
  "Arabic",
  "Amazigh",
  "Caribbean",
  "Chinese",
  "English",
  "Gujarati",
  "Hindi",
  "India",
  "Indonesian",
  "Italian",
  "Japanese",
  "Malay",
  "Morocco",
  "North America",
  "Peru",
  "Portuguese",
  "Quebec",
  "Spanish",
  "Tamil",
  "Thai",
  "Vietnamese",
  "Yoruba",
]);

/**
 * Les autres noms sur une ligne : « hing · férule persique ». La langue ou le lieu d'un nom passe
 * dans « Ailleurs dans le monde » ; toute autre précision (« proche », « ancien nom ») reste à côté
 * du nom, car sans elle le nom serait faux.
 */
export function nomsDuMot(autres: readonly { texte: string; precision?: string }[]): {
  ligne: string[];
  ailleurs: { ou: string; nom: string }[];
} {
  const lieux = (precision?: string) => {
    const liste = precision?.split(", ") ?? [];
    return liste.every((l) => AILLEURS.has(l)) ? liste : [];
  };
  return {
    ligne: autres.map((n) =>
      n.precision && !lieux(n.precision).length ? `${n.texte} (${n.precision})` : n.texte,
    ),
    ailleurs: autres.flatMap((n) => lieux(n.precision).map((ou) => ({ ou, nom: n.texte }))),
  };
}
