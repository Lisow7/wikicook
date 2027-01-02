/**
 * Étiquettes d'une fiche (planche F16) : tout est calculé depuis les ingrédients et les textes,
 * rien n'est saisi à la main (CA2.4). On ne dit jamais qu'un plat est « sans » un allergène.
 */
import type { ALLERGENES, Entree } from "../contenu/lexique.ts";
import { normaliser } from "./normaliser.ts";

export type Allergene = (typeof ALLERGENES)[number];
export const REGIMES = ["vegetarien", "vegan"] as const;
export type Regime = (typeof REGIMES)[number];

type EntreeLexique = Pick<
  Entree,
  "nom" | "allergenes" | "vegetarien" | "vegan" | "alcool" | "remplacer"
>;
type Trouver = (slug: string) => EntreeLexique | undefined;
/** Un ingrédient de la fiche : son `id`, et l'adresse de son entrée du lexique. */
export type IngredientFiche = { id: string; entree: string; facultatif?: boolean };

/** Un allergène de la fiche, et les ingrédients (par `id`) qui en contiennent ou peuvent en contenir. */
export type AllergeneFiche = { allergene: Allergene; contient: string[]; traces: string[] };

export type Bilan = {
  contient: AllergeneFiche[];
  /** Présents nulle part de façon certaine : « lisez l'étiquette ». */
  traces: AllergeneFiche[];
  /** Ingrédients absents du lexique : on ne sait rien d'eux, la fiche le dit. */
  inconnus: string[];
  regime: Regime | null;
  /** Ingrédients qui ne conviennent pas à chaque régime (ceux du lexique seulement). */
  refuse: Record<Regime, string[]>;
  /** Ingrédients alcoolisés : il en reste même après une longue cuisson. */
  alcool: string[];
};

/** `ordre` : la liste des 14 allergènes, dans l'ordre du règlement européen. */
export function bilanEtiquettes(
  ingredients: readonly IngredientFiche[],
  trouver: Trouver,
  ordre: readonly Allergene[],
): Bilan {
  const connus = ingredients.map((i) => ({ i, e: trouver(i.entree) }));
  const parAllergene = ordre
    .map((allergene) => ({
      allergene,
      contient: connus
        .filter(({ e }) => e?.allergenes?.contient.includes(allergene))
        .map(({ i }) => i.id),
      traces: connus
        .filter(
          ({ e }) =>
            e?.allergenes?.peut_contenir.includes(allergene) &&
            !e.allergenes.contient.includes(allergene),
        )
        .map(({ i }) => i.id),
    }))
    .filter((a) => a.contient.length > 0 || a.traces.length > 0);
  const tous = (regime: Regime) => connus.every(({ e }) => e?.[regime] === true);
  const refuse = (regime: Regime) =>
    connus.filter(({ e }) => e?.[regime] === false).map(({ i }) => i.id);
  return {
    contient: parAllergene.filter((a) => a.contient.length > 0),
    traces: parAllergene.filter((a) => a.contient.length === 0),
    inconnus: connus.filter(({ e }) => !e).map(({ i }) => i.id),
    regime: tous("vegan") ? "vegan" : tous("vegetarien") ? "vegetarien" : null,
    refuse: { vegetarien: refuse("vegetarien"), vegan: refuse("vegan") },
    alcool: connus.filter(({ e }) => e?.alcool).map(({ i }) => i.id),
  };
}

/**
 * Ce que la fiche a contre une table, pour l'attribut `data-pas-pour` (voir `styles/table.css`) :
 * les allergènes qu'elle contient et les régimes auxquels elle ne convient pas.
 */
export function pasPour({ contient, refuse }: Pick<Bilan, "contient" | "refuse">): string {
  return [
    ...contient.map((a) => a.allergene),
    ...REGIMES.filter((regime) => refuse[regime].length > 0),
  ].join(" ");
}

/**
 * Ce qu'on peut mettre à la place d'un ingrédient quand on évite un allergène ou qu'on suit un
 * régime. Prudence : un remplacement n'est proposé que si le lexique connaît tous ses ingrédients et
 * n'y voit aucune trace de cet allergène (« crème de soja » pour éviter le lait, oui ; pour éviter
 * le soja, non).
 */
export function remplacementPour(
  entree: EntreeLexique,
  evite: Allergene | Regime,
  trouver: Trouver,
): Entree["remplacer"][number] | undefined {
  const convient = (slug: string) => {
    const e = trouver(slug);
    if (!e) return false;
    if (evite === "vegan" || evite === "vegetarien") return e[evite] === true;
    const { contient = [], peut_contenir = [] } = e.allergenes ?? {};
    return !contient.includes(evite) && !peut_contenir.includes(evite);
  };
  return (
    entree.remplacer.find((r) => r.par.length > 0 && r.par.every(convient)) ??
    entree.remplacer.find((r) => r.omettre)
  );
}

/** Écrit dans l'effet d'un remplacement, en français ou en anglais (texte normalisé). */
const SANS_ALCOOL = /\bsans (alcool|vin)\b|\balcohol.free\b|\bwithout wine\b/;

/**
 * Que mettre à la place d'un ingrédient alcoolisé : d'abord ce que dit la fiche, écrit pour ce plat,
 * sinon le lexique, sans y prendre un autre alcool (le mirin se remplace aussi par du vin blanc).
 */
export function remplacementSansAlcool(
  nom: string,
  deLaFiche: readonly { de: string; vers: string; effet: string }[],
  entree: EntreeLexique,
  trouver: Trouver,
): { texte: string; effet: string } | undefined {
  const r = deLaFiche.find(
    (x) =>
      ` ${normaliser(nom)} `.includes(` ${normaliser(x.de)} `) &&
      SANS_ALCOOL.test(normaliser(x.effet)),
  );
  if (r) return { texte: r.vers, effet: r.effet };
  return entree.remplacer.find((x) => !x.par.some((slug) => trouver(slug)?.alcool));
}

/** Comment une note du lexique parle de chaque allergène (texte normalisé). */
const MOTS: Record<Allergene, RegExp> = {
  gluten: /\b(gluten|ble|wheat)\b/,
  crustaces: /\b(crustaces?|crevettes?|crustaceans?|shrimps?|prawns?)\b/,
  oeufs: /\b(oeufs?|eggs?)\b/,
  poissons: /\b(poissons?|fish)\b/,
  arachides: /\b(arachides?|peanuts?)\b/,
  soja: /\b(soja|soya?)\b/,
  lait: /\b(lait|laitiers?|lactose|fromages?|milk|dairy|cheese)\b/,
  "fruits-a-coque": /\b(fruits? a coque|noix|amandes?|noisettes?|nuts?)\b/,
  celeri: /\b(celeris?|celery)\b/,
  moutarde: /\b(moutarde|mustard)\b/,
  sesame: /\bsesame\b/,
  sulfites: /\bsul(f|ph)ites?\b/,
  lupin: /\blupin\b/,
  mollusques: /\b(mollusques?|molluscs?)\b/,
};

/**
 * La note d'un ingrédient, si elle éclaire cet allergène : « la plupart sont faites avec du blé »
 * n'aide pas quelqu'un qui a touché « Soja ».
 */
export function notePour(entree: EntreeLexique, allergene: Allergene): string | undefined {
  const { contient = [], peut_contenir = [], note } = entree.allergenes ?? {};
  if (!note) return undefined;
  const n = normaliser(note);
  const cites = [...contient, ...peut_contenir].filter((a) => MOTS[a].test(n));
  return cites.length === 0 || cites.includes(allergene) ? note : undefined;
}

export type Duree = {
  lieu: "frais" | "congele";
  n: number;
  unite: "heures" | "jours" | "mois";
};

const UNITE: Record<string, Duree["unite"]> = {
  h: "heures",
  jour: "jours",
  jours: "jours",
  mois: "mois",
  day: "jours",
  days: "jours",
  month: "mois",
  months: "mois",
};
const DUREE =
  /(\d+)\s(h|jours?|mois|days?|months?)\s(?:au|in\sthe)\s(réfrigérateur|congélateur|fridge|freezer)/g;
const CONGELE = /se\scongèle[^.]*?(\d+)\smois/i;
/** La phrase commence par la durée : l'étiquette la dit déjà, on ne garde que la suite. */
const DEBUT =
  /^(?:\d+\s(?:h|jours?|mois|days?|months?)\s(?:au|in\sthe)\s(?:réfrigérateur|congélateur|fridge|freezer)|se\scongèle\s\d+\smois)/i;

/**
 * « 3 mois au congélateur, sans le tadka. » → étiquette « 3 mois congelé » + « Sans le tadka. »
 * Un conseil dont la forme n'est pas reconnue reste entier, sans étiquette : rien ne se perd.
 */
export function lireConservation(texte: string): { durees: Duree[]; reste: string } {
  const durees: Duree[] = [...texte.matchAll(DUREE)].map((m) => ({
    lieu: m[3] === "réfrigérateur" || m[3] === "fridge" ? "frais" : "congele",
    n: Number(m[1]),
    unite: UNITE[m[2]!]!,
  }));
  const congele = CONGELE.exec(texte);
  if (congele) durees.push({ lieu: "congele", n: Number(congele[1]), unite: "mois" });
  const suite = texte.replace(DEBUT, "");
  if (suite === texte) return { durees, reste: texte };
  const reste = suite.replace(/^[\s,;:.]+/, "");
  return { durees, reste: reste.charAt(0).toLocaleUpperCase("fr") + reste.slice(1) };
}

/**
 * Jours où les restes du plat entier sont encore bons, au réfrigérateur. 0 s'il se mange tout de
 * suite, s'il se réchauffe mal, ou si le conseil ne vaut que pour une partie (« sans les œufs », « la sauce seule »).
 * Se lit dans la version française.
 */
export function joursDeGarde(conservation: readonly string[]): number {
  if (
    conservation.some((c) =>
      /tout de suite|dans l’heure|ne se garde pas|ne se réchauffe pas|utilisez le reste/i.test(c),
    )
  )
    return 0;
  for (const c of conservation) {
    const [, n, suite = ""] = /^(\d+)\sjours?\sau\sréfrigérateur([^.;:]*)/.exec(c) ?? [];
    if (n && !/\b(sans|seule?s?|crue?s?|pour l[ae]s?|à part)(?![a-zà-ÿ])/i.test(suite))
      return Number(n);
  }
  return 0;
}

export type Attention = "oeuf" | "cru" | "riz" | "piment" | "cuire";

/**
 * Les conseils de sécurité qui reviennent d'une fiche à l'autre deviennent une étiquette ; le
 * texte complet s'ouvre quand on la touche. Un conseil non reconnu reste dans « Astuces ».
 * Les deux langues se lisent ici ; un test vérifie qu'une traduction garde les étiquettes du français.
 */
export function attentionDe(conseil: string): Attention | null {
  const c = normaliser(conseil);
  if (/\b(enceintes?|fragiles?|pregnant)\b/.test(c)) {
    if (/\b(oeufs?|jaunes?|eggs?|yolks?)\b/.test(c)) return "oeuf";
    // Viande hachée, fromage au lait cru : le conseil demande de cuire jusqu'au centre.
    if (/\ba coeur\b|\bright through\b/.test(c)) return "cuire";
    // Poisson mariné, viande à peine chauffée par le bouillon.
    if (/\b(crue?s?|raw)\b/.test(c)) return "cru";
  }
  if (
    /\b(riz|rice)\b/.test(c) &&
    /rendre malade|temperature ambiante|make you ill|room temp/.test(c)
  )
    return "riz";
  if (/\b(toxiques?|toxic)\b/.test(c)) return "cuire";
  if (
    /\b(piments?|chill?ie?s?|scotch bonnets?)\b/.test(c) &&
    /tres fort|plus forts?\b|very hot|hottest/.test(c)
  )
    return "piment";
  return null;
}
