/**
 * Montrer un changement à un relecteur (planche « À faire ») : ce qui était écrit, ce qui le sera,
 * et les mots qui diffèrent. Pur, sans accès réseau, testé seul.
 */
import { quantiteExacte, type LangueFiche } from "./doses";
import { diffMots, type Changement, type Json, type Morceau } from "./edition";

type Objet = { [cle: string]: Json };

function estObjet(v: Json | undefined): v is Objet {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const joindre = (morceaux: (Json | undefined)[], entre: string) =>
  morceaux.filter((m) => m !== undefined && m !== null && m !== "").join(entre);

const minutes = (v: Json | undefined) => (typeof v === "number" ? `${v}\u00a0min` : "");

/** Une valeur de fiche en une phrase lisible : une étape avec sa durée, un ingrédient avec sa dose. */
export function valeurLisible(v: Json | undefined, langue: LangueFiche): string {
  if (v === undefined || v === null) return "";
  if (typeof v === "string")
    return v.replace(/\{([a-z0-9-]+)\}/g, (_, id: string) => id.replace(/-/g, " "));
  if (typeof v !== "object") return String(v);
  if (Array.isArray(v))
    return joindre(
      v.map((x) => valeurLisible(x, langue)),
      ", ",
    );
  if (typeof v.texte === "string" && !("nom" in v)) {
    const duree = minutes(v.duree_min);
    return joindre([valeurLisible(v.texte, langue), duree && `(${duree})`, v.note], " ");
  }
  if (typeof v.nom === "string" && typeof v.quantite === "number") {
    const dose = quantiteExacte(v.quantite, String(v.unite ?? ""), langue);
    return joindre([`${dose} ${v.nom}`, v.detail], ", ");
  }
  if ("duree_min" in v) {
    const duree = minutes(v.duree_min);
    return joindre([v.titre, duree && `(${duree})`], " ");
  }
  return joindre(
    Object.values(v).map((x) => valeurLisible(x, langue)),
    " · ",
  );
}

/** Les champs qui diffèrent, nommés : pour deux valeurs qui se lisent pareil (« facultatif »). */
function champsDifferents(a: Objet, b: Objet): [string, string] {
  const cles = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
    (c) => JSON.stringify(a[c]) !== JSON.stringify(b[c]),
  );
  const ecrire = (o: Objet) => cles.map((c) => `${c} : ${JSON.stringify(o[c] ?? null)}`).join(", ");
  return [ecrire(a), ecrire(b)];
}

export interface Difference {
  /** Vide : l'élément est ajouté. */
  avant: Morceau[];
  /** Vide : l'élément est retiré. */
  apres: Morceau[];
}

/** Deux textes face à face ; dans chacun, ce que l'autre n'a pas est marqué. */
export function comparerTextes(avant: string, apres: string): Difference {
  const tout = avant && apres ? diffMots(avant, apres) : [];
  const cote = (genre: "-" | "+", seul: string): Morceau[] =>
    tout.length > 0
      ? tout.filter((m) => m.genre === "=" || m.genre === genre)
      : seul
        ? [{ genre: "=", texte: seul }]
        : [];
  return { avant: cote("-", avant), apres: cote("+", apres) };
}

const EN_MINUTES = new Set(["info:preparation_min", "info:cuisson_min"]);

/** `nommer` traduit les valeurs codées (« facile », prix de 1 à 3). */
export function difference(
  c: Changement,
  langue: LangueFiche,
  nommer: (cle: string, valeur: string) => string = (_, v) => v,
): Difference {
  const ecrire = (v: Json | undefined) => {
    if (v === undefined || v === null) return "";
    if (EN_MINUTES.has(c.cle)) return minutes(v);
    if (c.cle === "info:niveau" || c.cle === "info:prix") return nommer(c.cle, String(v));
    return valeurLisible(v, langue);
  };
  let avant = ecrire(c.avant);
  let apres = ecrire(c.apres);
  if (avant === apres && estObjet(c.avant) && estObjet(c.apres))
    [avant, apres] = champsDifferents(c.avant, c.apres);
  return comparerTextes(avant, apres);
}

/** Les mots remplacés, si le changement tient en peu de mots (« pate » devient « pâte »). */
export function motsRemplaces({ avant, apres }: Difference): { de: string; vers: string } | null {
  const mots = (m: Morceau[], genre: "-" | "+") =>
    m
      .filter((x) => x.genre === genre)
      .map((x) => x.texte.trim())
      .join(" ");
  const de = mots(avant, "-");
  const vers = mots(apres, "+");
  return de && vers && de.length + vers.length <= 60 ? { de, vers } : null;
}
