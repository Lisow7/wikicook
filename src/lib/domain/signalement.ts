/**
 * Signaler (SPEC F10, planche J5 A et B) : les choix proposés et le message envoyé au salon
 * Discord des relecteurs. Pur : aucun accès réseau, testé seul.
 */

export const TYPES_ERREUR = [
  "quantite",
  "temps",
  "temperature",
  "ingredient",
  "allergene",
  "etape",
  "nom",
  "source",
  "autre",
] as const;
export type TypeErreur = (typeof TYPES_ERREUR)[number];

/** Sur un mot du lexique, quatre choix seulement (planche « Garder la main »). */
export const TYPES_MOT = ["definition", "allergene", "remplacement", "source"] as const;
export type TypeMot = (typeof TYPES_MOT)[number];

export const TYPES_ILLICITE = ["copie", "haine", "donnees", "arnaque", "autre"] as const;
export type TypeIllicite = (typeof TYPES_ILLICITE)[number];

export const COMMENT_SAIT = ["cuisine", "source", "connais"] as const;
export type CommentSait = (typeof COMMENT_SAIT)[number];

export const STATUTS_SIGNALEMENT = ["received", "in_progress", "fixed", "refused"] as const;
export type StatutSignalement = (typeof STATUTS_SIGNALEMENT)[number];

/** Longueurs maximales, identiques aux contraintes de la base. */
export const LIMITES = {
  texte: 1000,
  explication: 2000,
  nom: 120,
  email: 254,
  cible: 120,
} as const;

/** « Où » : « etape:2:1 » (temps 2, étape 1), « ingredient:toor-dal », « temps », « mot:ghee »… */
export const CIBLE =
  /^(etape:[0-9]{1,2}:[0-9]{1,2}|ingredient:[a-z0-9-]{1,60}|mot:[a-z0-9]+(?:-[a-z0-9]+)*|entete|temps|sources|photo|page|autre)$/;

export interface SignalementPourDiscord {
  genre: "error" | "illegal";
  numero: number;
  code: string;
  fiche: string | null;
  adresse: string | null;
  cible: string;
  type: string;
  ecrit?: string | null;
  juste?: string | null;
  comment?: readonly string[];
  explication?: string | null;
}

const LIBELLES_TYPE: Record<string, string> = {
  quantite: "Quantité",
  temps: "Temps",
  temperature: "Température",
  ingredient: "Ingrédient",
  allergene: "Allergène",
  etape: "Étape pas claire",
  nom: "Nom ou traduction",
  source: "Source",
  autre: "Autre",
  definition: "Définition",
  remplacement: "Remplacement",
  copie: "Texte ou photo copiés",
  haine: "Propos haineux ou violents",
  donnees: "Données personnelles",
  arnaque: "Arnaque ou publicité",
};

const LIBELLES_COMMENT: Record<string, string> = {
  cuisine: "je l’ai cuisinée",
  source: "j’ai une source",
  connais: "je connais ce plat",
};

/** Lisible par un humain : « Étape 2.1 », « Ingrédient toor-dal », « Sources ». */
export function libelleCible(cible: string): string {
  const [genre, a, b] = cible.split(":");
  if (genre === "etape") return `Étape ${a}.${b}`;
  if (genre === "ingredient") return `Ingrédient ${a}`;
  if (genre === "mot") return `Mot ${a}`;
  const simples: Record<string, string> = {
    entete: "En-tête",
    temps: "Temps",
    sources: "Sources",
    photo: "Photo",
    page: "Page",
    autre: "Autre",
  };
  return simples[genre ?? ""] ?? cible;
}

/**
 * Neutralise un texte venu d'un visiteur avant Discord : pas de mention (@everyone, @here, <@…>),
 * pas de mise en forme Markdown, pas de lien cliquable ni d'aperçu (SPEC § 8.6).
 */
export function neutraliser(texte: string, max: number, markdown = true): string {
  let propre = texte
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/@/g, "@\u200B")
    .replace(/(https?):\/\//gi, "$1\u200B://")
    .trim();
  // Le titre d'un fil n'interprète pas le Markdown : on n'échappe que le corps du message.
  if (markdown) propre = propre.replace(/([\\*_~`|>#[\]()-])/g, "\\$1");
  return propre.length > max ? `${propre.slice(0, max - 1)}…` : propre;
}

/** Titre du fil et contenu du premier message (2 000 caractères au plus, limite Discord). */
export function messageDiscord(s: SignalementPourDiscord): { titre: string; contenu: string } {
  const genre = s.genre === "illegal" ? "Illicite" : "Erreur";
  const type = LIBELLES_TYPE[s.type] ?? s.type;
  const ou = libelleCible(s.cible);
  const titre = neutraliser(
    `[${genre}] ${s.fiche ?? (s.cible.startsWith("mot:") ? "Lexique" : "Page")} · ${ou} · ${type}`,
    100,
    false,
  );
  const lignes = [
    `**Signalement n° ${s.numero}** · code ${s.code}`,
    s.adresse ? `Page : <${s.adresse}>` : null,
    `Où : ${neutraliser(ou, 120)} · Type : ${type}`,
    s.ecrit ? `Écrit : « ${neutraliser(s.ecrit, 500)} »` : null,
    s.juste ? `Juste : « ${neutraliser(s.juste, 500)} »` : null,
    s.comment && s.comment.length > 0
      ? `Comment : ${s.comment.map((c) => LIBELLES_COMMENT[c] ?? c).join(", ")}`
      : null,
    s.explication ? `Explication : « ${neutraliser(s.explication, 700)} »` : null,
    s.genre === "illegal"
      ? "Nom et e-mail du déclarant : dans l’espace relecture du site seulement."
      : null,
  ].filter((l): l is string => l !== null);
  const contenu = lignes.join("\n");
  return { titre, contenu: contenu.length > 2000 ? `${contenu.slice(0, 1999)}…` : contenu };
}

const LIBELLES_STATUT: Record<StatutSignalement, string> = {
  received: "Reçu",
  in_progress: "Pris en charge",
  fixed: "Corrigé",
  refused: "Refusé",
};

/** Message ajouté au fil quand un relecteur change le statut dans le site. */
export function messageStatut(statut: StatutSignalement, reponse: string | null): string {
  const base = `**${LIBELLES_STATUT[statut]}**`;
  return reponse ? `${base} : ${neutraliser(reponse, 1800)}` : base;
}

/** Message ajouté au fil quand la personne conteste le refus de son signalement. */
export function messageContestation(texte: string): string {
  return `**Refus contesté** : « ${neutraliser(texte, 1800)} »`;
}

/**
 * Ce qui prévient les relecteurs tout de suite (planche « À faire ») : la santé et l'illicite.
 * Le reste attend le résumé du jour.
 */
export function estUrgent(genre: "error" | "illegal", type: string): boolean {
  return genre === "illegal" || type === "allergene";
}

const LIBELLES_ALERTE: Record<string, string> = {
  allergene_retire: "Allergène retiré",
  ingredient_non_relie: "Ingrédient pas relié au lexique",
  ingredient_renomme: "Ingrédient renommé",
  cuisson_baisse: "Cuisson baissée de plus de 25 %",
  temperature_baisse: "Température baissée de plus de 25 %",
};

/** Une modification qui touche à la santé : ni le nom de l'auteur, ni son texte. */
export function messagePropositionUrgente(
  fiche: string,
  alertes: readonly { code: string; detail: string }[],
  boite: string,
): { titre: string; contenu: string } {
  const lignes = alertes
    .slice(0, 8)
    .map((a) => `${LIBELLES_ALERTE[a.code] ?? "Alerte"} : ${neutraliser(a.detail, 120)}`);
  return {
    titre: neutraliser(`[Santé] ${fiche} · modification à relire`, 100, false),
    contenu: [
      "**Une modification attend, et n’est pas en ligne**",
      ...(lignes.length > 0 ? lignes : ["Elle touche à la sécurité ou à un allergène."]),
      `À faire : <${boite}>`,
    ].join("\n"),
  };
}

/** Ce que renvoie `resume_relecture` : des nombres, et la date de la plus ancienne demande. */
export interface Resume {
  propositions: number;
  signalements: number;
  contestations: number;
  /** Absent tant que la base ne connaît pas les recettes demandées. */
  demandes?: number;
  depuis: string | null;
}

/** Le résumé du jour, ou null si personne n'attend. */
export function messageResume(
  r: Resume,
  boite: string,
  maintenant: Date,
): { titre: string; contenu: string } | null {
  const demandes = r.demandes ?? 0;
  const total = r.propositions + r.signalements + r.contestations + demandes;
  if (total === 0) return null;
  const compte = (n: number, mot: string) => (n > 0 ? [`${n} ${mot}${n > 1 ? "s" : ""}`] : []);
  const jours = r.depuis
    ? Math.floor((maintenant.getTime() - new Date(r.depuis).getTime()) / 86_400_000)
    : 0;
  return {
    titre: total > 1 ? `[Résumé] ${total} personnes attendent` : "[Résumé] 1 personne attend",
    contenu: [
      [
        ...compte(r.propositions, "modification"),
        ...compte(r.signalements, "signalement"),
        ...compte(r.contestations, "refus contesté"),
        ...(demandes > 0
          ? [`${demandes} recette${demandes > 1 ? "s" : ""} demandée${demandes > 1 ? "s" : ""}`]
          : []),
      ].join(" · "),
      jours > 0 ? `La plus ancienne attend depuis ${jours} jour${jours > 1 ? "s" : ""}.` : null,
      `À faire : <${boite}>`,
    ]
      .filter((l) => l !== null)
      .join("\n"),
  };
}
