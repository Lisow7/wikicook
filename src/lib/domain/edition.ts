/**
 * Modifier une fiche (SPEC F9, planche J5 C et F2) : liste des changements et fusion quand la
 * fiche a changé pendant la modification. Pur, sans accès réseau, testé seul.
 *
 * Une fiche est découpée en « éléments » comparables un à un : chaque champ d'en-tête, chaque
 * ingrédient (par son identifiant), chaque étape (par sa place), chaque source (par son lien),
 * le reste en bloc. Seuls les éléments touchés des deux côtés demandent un choix.
 *
 * Une étape n'a que sa place pour la reconnaître. Dès qu'une étape est ajoutée ou retirée, les
 * places ne se correspondent plus : la fusion prend alors toutes les étapes d'un même côté.
 */

export type Json = null | boolean | number | string | Json[] | { [cle: string]: Json };
export type FicheJson = { [cle: string]: Json };

export const CHAMPS_INFOS = [
  "titre",
  "accroche",
  "portions",
  "preparation_min",
  "cuisson_min",
  "niveau",
  "prix",
] as const;

export type GenreElement =
  "info" | "ingredient" | "etape" | "temps" | "etapes" | "source" | "autre";

export interface Element {
  cle: string;
  genre: GenreElement;
  valeur: Json | undefined;
}

function egal(a: Json | undefined, b: Json | undefined): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function objets(v: Json | undefined): { [cle: string]: Json }[] {
  return Array.isArray(v)
    ? v.filter(
        (x): x is { [cle: string]: Json } =>
          typeof x === "object" && x !== null && !Array.isArray(x),
      )
    : [];
}

const TOUTES_LES_ETAPES = "etapes:toutes";

/** Nombre d'étapes de chaque temps : « 2,1 ». */
function places(f: FicheJson): string {
  return objets(f.temps)
    .map((t) => objets(t.etapes).length)
    .join();
}

/** Les éléments d'une fiche, dans l'ordre d'affichage. */
export function elements(f: FicheJson, etapesEnBloc = false): Map<string, Element> {
  const m = new Map<string, Element>();
  for (const c of CHAMPS_INFOS)
    m.set(`info:${c}`, { cle: `info:${c}`, genre: "info", valeur: f[c] });
  objets(f.ingredients).forEach((g, gi) => {
    m.set(`groupe:${gi}`, { cle: `groupe:${gi}`, genre: "autre", valeur: g.groupe });
    for (const i of objets(g.liste)) {
      const id = String(i.id);
      m.set(`ingredient:${id}`, {
        cle: `ingredient:${id}`,
        genre: "ingredient",
        valeur: { ...i, groupe: gi },
      });
    }
  });
  if (etapesEnBloc) {
    const valeur = objets(f.temps).filter((t) => objets(t.etapes).length > 0);
    m.set(TOUTES_LES_ETAPES, { cle: TOUTES_LES_ETAPES, genre: "etapes", valeur });
  }
  (etapesEnBloc ? [] : objets(f.temps)).forEach((t, ti) => {
    m.set(`temps:${ti + 1}`, {
      cle: `temps:${ti + 1}`,
      genre: "temps",
      valeur: { titre: t.titre ?? null, duree_min: t.duree_min ?? null },
    });
    objets(t.etapes).forEach((e, ei) => {
      const cle = `etape:${ti + 1}:${ei + 1}`;
      m.set(cle, { cle, genre: "etape", valeur: e });
    });
  });
  for (const s of objets(f.sources)) {
    const cle = `source:${String(s.url)}`;
    m.set(cle, { cle, genre: "source", valeur: s });
  }
  const connus = new Set<string>([...CHAMPS_INFOS, "ingredients", "temps", "sources"]);
  for (const [c, v] of Object.entries(f)) {
    if (!connus.has(c)) m.set(`autre:${c}`, { cle: `autre:${c}`, genre: "autre", valeur: v });
  }
  return m;
}

export interface Changement {
  cle: string;
  genre: GenreElement;
  avant: Json | undefined;
  apres: Json | undefined;
}

/** Ce qui a changé entre deux fiches, élément par élément (écran « Envoyer », C4). */
export function changements(avant: FicheJson, apres: FicheJson): Changement[] {
  const a = elements(avant);
  const b = elements(apres);
  const cles = [...new Set([...a.keys(), ...b.keys()])];
  return cles
    .filter((c) => !egal(a.get(c)?.valeur, b.get(c)?.valeur))
    .map((c) => ({
      cle: c,
      genre: (b.get(c) ?? a.get(c))!.genre,
      avant: a.get(c)?.valeur,
      apres: b.get(c)?.valeur,
    }));
}

export interface Conflit {
  cle: string;
  genre: GenreElement;
  mienne: Json | undefined;
  leur: Json | undefined;
}

/**
 * Fusion à trois (F2) : `base` = version de départ, `mienne` = la modification en cours,
 * `leur` = la version publiée entre-temps. Renvoie les éléments touchés seulement par moi
 * (gardés tels quels) et les conflits (touchés des deux côtés, différemment).
 */
export function comparerTrois(
  base: FicheJson,
  mienne: FicheJson,
  leur: FicheJson,
): { gardes: Changement[]; conflits: Conflit[] } {
  const enBloc = new Set([base, mienne, leur].map(places)).size > 1;
  const b = elements(base, enBloc);
  const m = elements(mienne, enBloc);
  const l = elements(leur, enBloc);
  const gardes: Changement[] = [];
  const conflits: Conflit[] = [];
  for (const c of [...new Set([...b.keys(), ...m.keys(), ...l.keys()])]) {
    const vb = b.get(c)?.valeur;
    const vm = m.get(c)?.valeur;
    const vl = l.get(c)?.valeur;
    const genre = (m.get(c) ?? l.get(c) ?? b.get(c))!.genre;
    if (egal(vb, vm) || egal(vm, vl)) continue;
    if (egal(vb, vl)) gardes.push({ cle: c, genre, avant: vb, apres: vm });
    else conflits.push({ cle: c, genre, mienne: vm, leur: vl });
  }
  return { gardes, conflits };
}

/**
 * Reconstruit une fiche à partir de la version publiée (`leur`) en y appliquant mes changements
 * gardés et, pour chaque conflit, le côté choisi. Les ingrédients restent dans leur groupe ;
 * un ingrédient ajouté va dans le groupe où je l'avais mis (ou le dernier s'il n'existe plus).
 */
export function fusionner(
  base: FicheJson,
  mienne: FicheJson,
  leur: FicheJson,
  choix: Readonly<Record<string, "mienne" | "leur">>,
): FicheJson {
  const { gardes, conflits } = comparerTrois(base, mienne, leur);
  const appliquer = new Map<string, Json | undefined>();
  for (const g of gardes) appliquer.set(g.cle, g.apres);
  for (const c of conflits) if (choix[c.cle] === "mienne") appliquer.set(c.cle, c.mienne);

  const resultat: FicheJson = structuredClone(leur);
  for (const [cle, valeur] of appliquer) {
    const [genre, ...reste] = cle.split(":");
    const id = reste.join(":");
    if (genre === "info" || genre === "autre") {
      if (valeur === undefined) delete resultat[id];
      else resultat[id] = valeur;
    } else if (genre === "groupe") {
      const g = objets(resultat.ingredients)[Number(id)];
      if (g && typeof valeur === "string") g.groupe = valeur;
    } else if (genre === "ingredient") {
      const groupes = objets(resultat.ingredients);
      for (const g of groupes) g.liste = objets(g.liste).filter((i) => i.id !== id);
      if (valeur && typeof valeur === "object" && !Array.isArray(valeur)) {
        const { groupe, ...ingredient } = valeur;
        const cible = groupes[typeof groupe === "number" ? groupe : -1] ?? groupes.at(-1);
        if (cible) {
          const liste = objets(cible.liste);
          // À sa place d'origine dans ma version, sinon à la fin du groupe.
          const ordre = objets(objets(mienne.ingredients)[Number(groupe)]?.liste).map((i) => i.id);
          const rang = ordre.indexOf(id);
          const avant = liste.findIndex((i) => ordre.indexOf(i.id as string) > rang);
          liste.splice(avant === -1 ? liste.length : avant, 0, ingredient);
          cible.liste = liste;
        }
      }
      resultat.ingredients = groupes.filter((g) => objets(g.liste).length > 0);
    } else if (genre === "temps") {
      const t = objets(resultat.temps)[Number(id) - 1];
      if (t && valeur && typeof valeur === "object" && !Array.isArray(valeur)) {
        if (valeur.titre !== undefined && valeur.titre !== null) t.titre = valeur.titre;
        if (valeur.duree_min !== undefined && valeur.duree_min !== null)
          t.duree_min = valeur.duree_min;
      }
    } else if (genre === "etape") {
      // Même nombre d'étapes partout (sinon : « etapes ») : chacune est remplacée à sa place.
      const [ti, ei] = id.split(":").map(Number);
      const etapes = objets(resultat.temps)[(ti ?? 1) - 1]?.etapes;
      if (Array.isArray(etapes) && valeur !== undefined) etapes[(ei ?? 1) - 1] = valeur;
    } else if (genre === "etapes") {
      resultat.temps = valeur ?? [];
    } else if (genre === "source") {
      const sources = objets(resultat.sources).filter((s) => s.url !== id);
      if (valeur !== undefined) sources.push(valeur as { [cle: string]: Json });
      resultat.sources = sources;
    }
  }
  return resultat;
}

/** Identifiant d'un nouvel ingrédient, tiré de son nom (« Huile neutre » → « huile-neutre »). */
export function identifiant(nom: string, existants: ReadonlySet<string>): string {
  const base =
    nom
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "ingredient";
  let id = base;
  for (let n = 2; existants.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

/** Remplace une marque de dose dans les étapes (identifiant renommé ou ingrédient retiré). */
export function renommerDose(texte: string, ancien: string, nouveau: string): string {
  return texte.replaceAll(`{${ancien}}`, nouveau ? `{${nouveau}}` : "");
}

export interface Morceau {
  genre: "=" | "-" | "+";
  texte: string;
}

/**
 * Différence mot à mot entre deux textes (planche E2 : « ~~cisellé~~ ciselé »). Plus longue
 * sous-suite commune sur les mots ; au-delà de 400 mots de chaque côté, tout l'ancien texte est
 * barré et tout le nouveau ajouté (pas de calcul géant dans le navigateur).
 */
export function diffMots(avant: string, apres: string): Morceau[] {
  const a = avant.split(/(\s+)/).filter((m) => m !== "");
  const b = apres.split(/(\s+)/).filter((m) => m !== "");
  if (a.length > 800 || b.length > 800) {
    return [
      ...(avant ? [{ genre: "-" as const, texte: avant }] : []),
      ...(apres ? [{ genre: "+" as const, texte: apres }] : []),
    ];
  }
  const l: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      l[i]![j] = a[i] === b[j] ? l[i + 1]![j + 1]! + 1 : Math.max(l[i + 1]![j]!, l[i]![j + 1]!);
    }
  }
  const sortie: Morceau[] = [];
  const pousser = (genre: Morceau["genre"], texte: string) => {
    const dernier = sortie[sortie.length - 1];
    if (dernier?.genre === genre) dernier.texte += texte;
    else sortie.push({ genre, texte });
  };
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      pousser("=", a[i]!);
      i++;
      j++;
    } else if (l[i + 1]![j]! >= l[i]![j + 1]!) {
      pousser("-", a[i++]!);
    } else {
      pousser("+", b[j++]!);
    }
  }
  while (i < a.length) pousser("-", a[i++]!);
  while (j < b.length) pousser("+", b[j++]!);
  return sortie;
}
