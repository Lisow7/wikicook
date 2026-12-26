/**
 * « Garder la main » (planche du même nom) : les motifs, les durées et la lettre qui part. La lettre
 * se montre avant l'envoi, mot pour mot : l'écran et l'e-mail la lisent ici.
 */

export const ETATS = ["open", "review", "paused"] as const;
export type EtatContributions = (typeof ETATS)[number];

export const MOTIFS_SUSPENSION = ["publicite", "insultes", "degradations", "signalements"] as const;
export type MotifSuspension = (typeof MOTIFS_SUSPENSION)[number];

export const MOTIFS_RETRAIT = ["donnees", "copie", "sante", "haine", "publicite"] as const;
export type MotifRetrait = (typeof MOTIFS_RETRAIT)[number];

/** En jours ; `null` : sans date de fin. */
export const DUREES = [7, 30, null] as const;
export type Duree = (typeof DUREES)[number];

/** Une phrase courte en haut du site : au-delà, elle prend trop de place sur un téléphone. */
export const ANNONCE_MAX = 120;

/** À remplacer avant d'envoyer un avertissement : la personne doit savoir ce qu'on lui reproche. */
export const A_REMPLIR = "[…]";

type Langue = "fr" | "en";

const PHRASES = {
  fr: {
    motifs: {
      publicite: "de la publicité a été publiée plusieurs fois",
      insultes: "des propos insultants ou haineux ont été publiés",
      degradations: "des recettes ont été abîmées plusieurs fois",
      signalements: "de faux signalements ont été envoyés plusieurs fois",
    },
    bonjour: (nom: string) => `Bonjour ${nom},`,
    jusque: (date: string) => `jusqu’au ${date}`,
    sansFin: "sans date de fin",
    suspension: (fin: string, motif: string) =>
      `Votre compte ne peut plus contribuer ${fin}, car ${motif}.`,
    reste:
      "Vous pouvez toujours lire, cuisiner et garder votre carnet. Vous avez six mois pour contester dans «\u00a0Ma participation\u00a0».",
    avertissement: (nom: string) =>
      `Bonjour ${nom}, vous avez publié ${A_REMPLIR}. Merci de ne pas recommencer\u202f: la prochaine fois, votre compte pourra être suspendu.`,
  },
  en: {
    motifs: {
      publicite: "advertising was posted several times",
      insultes: "insulting or hateful comments were posted",
      degradations: "recipes were damaged several times",
      signalements: "false reports were sent several times",
    },
    bonjour: (nom: string) => `Hello ${nom},`,
    jusque: (date: string) => `until ${date}`,
    sansFin: "from now on, with no end date",
    suspension: (fin: string, motif: string) =>
      `Your account can’t contribute ${fin}, because ${motif}.`,
    reste:
      "You can still read, cook and keep your notebook. You have six months to appeal in “My activity”.",
    avertissement: (nom: string) =>
      `Hello ${nom}, you posted ${A_REMPLIR}. Please don’t do it again: next time, your account may be suspended.`,
  },
} as const;

/** « 21 janvier 2027 », à l'heure de Paris : la même date pour l'administrateur et la personne. */
export const enToutesLettres = (jour: Date, langue: Langue): string =>
  new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "long",
    timeZone: "Europe/Paris",
  }).format(jour);

/** Le dernier jour d'une suspension qui commence `depuis`, ou `null` si elle n'a pas de fin. */
export function finDe(duree: Duree, depuis: Date): Date | null {
  return duree === null ? null : new Date(depuis.getTime() + duree * 86_400_000);
}

export const motifEnClair = (motif: MotifSuspension, langue: Langue): string =>
  PHRASES[langue].motifs[motif];

/** « jusqu'au 21 janvier 2027 », ou « sans date de fin ». */
export const finEnClair = (fin: Date | null, langue: Langue): string =>
  fin ? PHRASES[langue].jusque(enToutesLettres(fin, langue)) : PHRASES[langue].sansFin;

/** La lettre de suspension, paragraphe par paragraphe, dans la langue de la personne. */
export function lettreSuspension(d: {
  langue: Langue;
  nom: string;
  motif: MotifSuspension;
  fin: Date | null;
}): string[] {
  const p = PHRASES[d.langue];
  return [p.bonjour(d.nom), p.suspension(finEnClair(d.fin, d.langue), p.motifs[d.motif]), p.reste];
}

export const modeleAvertissement = (nom: string, langue: Langue): string =>
  PHRASES[langue].avertissement(nom);

/** « Contributeur 4127 » : un nom neutre, proposé à la place d'un nom insultant. */
export const nomNeutre = (langue: Langue, hasard: number): string =>
  `${langue === "fr" ? "Contributeur" : "Contributor"} ${1000 + Math.floor(hasard * 9000)}`;

/** Une décision qui concerne la personne, telle que la base la lui montre (`mes_mesures`). */
export interface MaMesure {
  id: string;
  genre: "warning" | "suspension" | "rename" | "hidden" | "withdrawn";
  motif: MotifSuspension | MotifRetrait | null;
  message: string | null;
  titre: string | null;
  numero: number | null;
  le: string;
  fin: string | null;
  levee_le: string | null;
  lue: boolean;
  contestation: string | null;
  contestable: boolean;
  contestable_jusqu_au: string;
  reponse: string | null;
  repondu_le: string | null;
}

export const suspensionEnCours = (
  mesures: readonly MaMesure[],
  maintenant: Date,
): MaMesure | undefined =>
  mesures.find(
    (m) =>
      m.genre === "suspension" && !m.levee_le && (m.fin === null || new Date(m.fin) > maintenant),
  );

/**
 * Ce que la personne voit en haut de « Ma participation » : la suspension en cours et ce qu'elle n'a
 * pas encore lu. Le reste se replie dessous : elle peut encore le contester.
 */
export function rangerMesures(mesures: readonly MaMesure[], maintenant: Date) {
  const suspension = suspensionEnCours(mesures, maintenant);
  const aLire = mesures.filter((m) => m.genre !== "suspension" && !m.lue && !m.levee_le);
  const enHaut = suspension ? [suspension, ...aLire] : aLire;
  return { enHaut, passees: mesures.filter((m) => !enHaut.includes(m)) };
}
