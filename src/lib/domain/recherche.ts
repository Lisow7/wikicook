/**
 * Ce que veut dire une recherche, et ce qui lui ressemble assez pour être montré.
 * La base rapproche les mots par leurs groupes de lettres : « gado gado » y ressemble à « garlic ».
 * Ici on écarte ces rapprochements, pour dire franchement « pas encore » plutôt que montrer de l'ail.
 */
import type { ALLERGENES } from "../contenu/lexique.ts";
import { normaliser } from "../contenu/lexique.ts";
import type { Regime } from "./etiquettes.ts";

type Allergene = (typeof ALLERGENES)[number];

/** Scores de la base : 3 = le nom exact, 2 = le début du nom, 1 = un mot de la fiche. */
const SUR = 1;
/** En dessous de 1, une faute de frappe : assez proche, ou un peu moins
 *  mais à une ou deux lettres du nom trouvé (« cumun », pas « tajine » pour « tahiné »). */
const PROCHE = 0.6;
const DOUTEUX = 0.5;

/** Nombre de lettres à changer, ajouter ou retirer pour passer d'un mot à l'autre. */
export function lettresDEcart(a: string, b: string): number {
  let avant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++)
      ligne.push(
        Math.min(ligne[j - 1]! + 1, avant[j]! + 1, avant[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)),
      );
    avant = ligne;
  }
  return avant[b.length]!;
}

/** Une faute pour un mot court, deux à partir de huit lettres ; rien sous quatre lettres. */
const fauteDeFrappe = (saisie: string, nom: string) =>
  saisie.length >= 4 && lettresDEcart(saisie, nom) <= (saisie.length >= 8 ? 2 : 1);

/**
 * Les résultats à montrer. Dès qu'un mot est reconnu pour de bon, les « presque » disparaissent ;
 * sinon, il ne reste que les fautes de frappe plausibles.
 */
export function garderProches<R extends { score: number; nom_trouve: string | null }>(
  resultats: readonly R[],
  saisie: string,
): R[] {
  if (resultats.some((r) => r.score >= SUR)) return resultats.filter((r) => r.score >= SUR);
  const mot = normaliser(saisie);
  return resultats.filter(
    (r) =>
      r.score >= PROCHE ||
      (r.score >= DOUTEUX && fauteDeFrappe(mot, normaliser(r.nom_trouve ?? ""))),
  );
}

/** Chaque mot tapé commence un mot de ces textes : « fried ri » pour « Egg fried rice ». */
export function tousLesMots(saisie: string, textes: readonly string[]): boolean {
  const mots = textes.flatMap((t) => normaliser(t).split(" "));
  const tapes = normaliser(saisie).split(" ").filter(Boolean);
  return tapes.length > 0 && tapes.every((m) => mots.some((x) => x.startsWith(m)));
}

/** « sans gluten », « allergique aux noix », « dairy-free » : la personne évite quelque chose. */
const EVITE =
  /^(sans|pas de|no|without|allergi\w*|intoleran\w*)\b|\b(free|allerg(y|ies|ic)|intoleran\w*)$/;

const MOTS: [Allergene | Regime, RegExp][] = [
  ["gluten", /\b(gluten|ble|wheat|coeliaque|celiac)\b/],
  ["crustaces", /\b(crustaces?|crevettes?|shellfish|crustaceans?|shrimps?|prawns?)\b/],
  ["oeufs", /\b(oeufs?|eggs?)\b/],
  ["poissons", /\b(poissons?|fish)\b/],
  ["arachides", /\b(arachides?|cacahuetes?|peanuts?)\b/],
  ["soja", /\b(soja|soya?)\b/],
  ["fruits-a-coque", /\b(fruits? a coques?|noix|amandes?|noisettes?|(tree )?nuts?)\b/],
  ["lait", /\b(lait|laitiers?|laitages?|lactose|fromages?|milk|dairy|cheese)\b/],
  ["celeri", /\b(celeris?|celery)\b/],
  ["moutarde", /\b(moutarde|mustard)\b/],
  ["sesame", /\bsesame\b/],
  ["sulfites", /\bsul(f|ph)ites?\b/],
  ["lupin", /\blupins?\b/],
  ["mollusques", /\b(mollusques?|molluscs?|mollusks?)\b/],
  ["vegetarien", /\b(viandes?|meat)\b/],
];

/**
 * Ce que la recherche demande d'éviter, sinon `null`. « lait de coco » ou « noix » seuls restent
 * une recherche d'ingrédient : il faut dire « sans », « allergie », « free »…
 */
export function aEviter(saisie: string): Allergene | Regime | null {
  const texte = normaliser(saisie).replace(/-/g, " ");
  if (!EVITE.test(texte)) return /\b(coeliaque|celiac)\b/.test(texte) ? "gluten" : null;
  return MOTS.find(([, mots]) => mots.test(texte))?.[0] ?? null;
}

/** Un remplacement du lexique écrit pour cela : « Tamari sans gluten », « Version sans poisson ». */
export function ditSans(texte: string, evite: Allergene | Regime): boolean {
  const [, mots] = MOTS.find(([cle]) => cle === evite) ?? [];
  return normaliser(texte)
    .split(/\bsans /)
    .slice(1)
    .some((suite) => (mots?.exec(suite)?.index ?? -1) === 0);
}
