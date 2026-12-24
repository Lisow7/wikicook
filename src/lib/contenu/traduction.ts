/**
 * Traduction anglaise d'une fiche ou d'un mot (CA14.4), phrase par phrase : un fichier de
 * `content/traductions/en/` associe chaque texte français à sa traduction. Les doses, les
 * durées, l'ordre des étapes et les allergènes ne sont jamais recopiés : ils viennent de l'original.
 *
 * Tout ou rien : dès qu'une phrase française a changé (modification sur le site), sa traduction
 * n'existe plus et la page entière revient à l'original. On ne mélange jamais deux langues, et une
 * dose ou un allergène corrigé en français n'est jamais contredit par une vieille traduction.
 */
import type { Entree } from "./lexique.ts";
import type { Fiche } from "./schema.ts";

type Ecrire = (texte: string) => string;

/** La même fiche, avec chaque texte lisible passé par `t`. Les sources gardent leur titre. */
export function parcourirFiche(f: Fiche, t: Ecrire): Fiche {
  const tous = (liste: string[]) => liste.map(t);
  return {
    ...f,
    titre: t(f.titre),
    accroche: t(f.accroche),
    origine: tous(f.origine),
    materiel: tous(f.materiel),
    mots_cles: tous(f.mots_cles),
    ingredients: f.ingredients.map((g) => ({
      groupe: t(g.groupe),
      liste: g.liste.map((i) => ({
        ...i,
        nom: t(i.nom),
        ...(i.pluriel ? { pluriel: t(i.pluriel) } : {}),
        ...(i.detail ? { detail: t(i.detail) } : {}),
      })),
    })),
    temps: f.temps.map((x) => ({
      ...x,
      titre: t(x.titre),
      etapes: x.etapes.map((e) => ({
        ...e,
        texte: t(e.texte),
        ...(e.note ? { note: t(e.note) } : {}),
      })),
    })),
    conservation: tous(f.conservation),
    si_ca_rate: f.si_ca_rate.map((x) => ({ probleme: t(x.probleme), solution: t(x.solution) })),
    remplacer: f.remplacer.map((r) => ({
      de: t(r.de),
      vers: t(r.vers),
      effet: t(r.effet),
      ...(r.ratio ? { ratio: t(r.ratio) } : {}),
    })),
    variantes: f.variantes.map((v) => ({ nom: t(v.nom), texte: t(v.texte) })),
    conseils: tous(f.conseils),
    histoire: tous(f.histoire),
  };
}

/** Le même mot du lexique, avec chaque texte lisible passé par `t`. */
export function parcourirEntree(e: Entree, t: Ecrire): Entree {
  const option = <C extends "choisir" | "saison" | "conservation" | "bon_a_savoir">(cle: C) =>
    e[cle] ? { [cle]: t(e[cle]) } : {};
  return {
    ...e,
    nom: t(e.nom),
    // Une traduction vide retire un nom qui n'a pas de sens dans l'autre langue (« citron jaune »).
    autres_noms: e.autres_noms
      .map((n) => ({
        texte: t(n.texte),
        ...(n.precision ? { precision: t(n.precision) } : {}),
      }))
      .filter((n) => n.texte !== ""),
    definition: t(e.definition),
    ...(e.allergenes
      ? {
          allergenes: {
            ...e.allergenes,
            ...(e.allergenes.note ? { note: t(e.allergenes.note) } : {}),
          },
        }
      : {}),
    ...option("choisir"),
    ...option("saison"),
    ...option("conservation"),
    ...option("bon_a_savoir"),
    remplacer: e.remplacer.map((r) => ({
      ...r,
      texte: t(r.texte),
      effet: t(r.effet),
      ...(r.pour ? { pour: t(r.pour) } : {}),
      ...(r.ratio ? { ratio: t(r.ratio) } : {}),
    })),
  };
}

/** Texte français → traduction. */
export type Textes = ReadonlyMap<string, string>;

/** Traduit tout, ou rien : `null` dès qu'un texte n'a pas sa traduction. */
function toutOuRien<T>(parcourir: (t: Ecrire) => T, textes: Textes): T | null {
  let complet = true;
  const traduit = parcourir((texte) => {
    const autre = textes.get(texte);
    if (autre === undefined) complet = false;
    return autre ?? texte;
  });
  return complet ? traduit : null;
}

/**
 * La fiche dans l'autre langue, ou `null`. Une traduction que personne n'a relue ne porte jamais le
 * tampon « Vérifiée » de l'original.
 */
export function traduireFiche(f: Fiche, textes: Textes): Fiche | null {
  const traduite = toutOuRien((t) => parcourirFiche(f, t), textes);
  if (!traduite) return null;
  const fiche: Fiche = { ...traduite, langue: "en", statut: "a_relire" };
  delete fiche.verifieeLe;
  return fiche;
}

/** Le mot dans l'autre langue, ou `null`. */
export function traduireEntree(e: Entree, textes: Textes): Entree | null {
  const traduite = toutOuRien((t) => parcourirEntree(e, t), textes);
  return traduite && { ...traduite, langue: "en", statut: "a_relire" };
}
