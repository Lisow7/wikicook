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

/** « Où » : « etape:2:1 » (temps 2, étape 1), « ingredient:toor-dal », « temps », « sources »… */
export const CIBLE =
  /^(etape:[0-9]{1,2}:[0-9]{1,2}|ingredient:[a-z0-9-]{1,60}|entete|temps|sources|photo|page|autre)$/;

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
  const titre = neutraliser(`[${genre}] ${s.fiche ?? "Page"} · ${ou} · ${type}`, 100, false);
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
