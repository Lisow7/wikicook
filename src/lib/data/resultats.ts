import "server-only";
import { regionParId, type Langue } from "@/lib/contenu/regions";
import type { Genre } from "@/lib/contenu/indexRecherche";
import { tousLesMots } from "@/lib/domain/recherche";
import { entreeParSlug } from "./lexique";
import { toutesLesFiches } from "./recettes";
import { rechercher, type RecetteTrouvee, type Resultat } from "./recherche";

/**
 * La base cherche dans les deux langues mais répond avec les titres français : ici, chaque résultat
 * reprend les textes de la page qu'il ouvre.
 */
async function dansLaLangue(resultats: Resultat[], langue: Langue): Promise<Resultat[]> {
  const fiches = new Map((await toutesLesFiches(langue)).map((f) => [`${f.region}/${f.slug}`, f]));
  return resultats.map((r) => {
    if (r.genre === "region") return { ...r, titre: regionParId(r.slug)?.[langue].nom ?? r.titre };
    if (r.genre === "recette") {
      const f = fiches.get(`${r.region_id}/${r.slug}`);
      if (!f) return r;
      const donnees = { ...r.donnees, origine: f.origine.join(" · ") };
      return { ...r, titre: f.titre, sous_titre: f.accroche, donnees };
    }
    const e = entreeParSlug(r.slug, langue);
    if (!e) return r;
    if (r.genre !== "remplacement") return { ...r, titre: e.nom, sous_titre: e.definition };
    const premier = e.remplacer[0];
    if (!premier) return r;
    const dose = premier.pour && premier.ratio ? ` (${premier.pour} → ${premier.ratio})` : "";
    return { ...r, titre: e.nom, sous_titre: premier.texte + dose };
  });
}

/**
 * La recherche dans la langue de la page. L'index de la base ne connaît que le texte français des
 * recettes : en anglais, on y ajoute celles dont le titre ou les mots-clés traduits conviennent
 * (« fried rice »), et une vraie trouvaille chasse les rapprochements de lettres.
 */
export async function chercher(
  saisie: string,
  genre: Genre | null,
  parGenre: number,
  langue: Langue,
): Promise<Resultat[]> {
  const base = await rechercher(saisie, genre, parGenre);
  if (langue === "fr") return base;
  const trouves = await dansLaLangue(base, langue);
  if (genre && genre !== "recette") return trouves;

  const deja = new Set(trouves.flatMap((r) => (r.genre === "recette" ? [r.slug] : [])));
  const enPlus = (await toutesLesFiches(langue)).filter(
    (f) =>
      f.langue === langue &&
      !deja.has(f.slug) &&
      tousLesMots(saisie, [f.titre, ...f.mots_cles, ...f.origine]),
  );
  if (enPlus.length === 0) return trouves;
  const sures = trouves.filter((r) => r.score >= 1);
  const recettes = sures.filter((r) => r.genre === "recette");
  const total = (recettes[0]?.total ?? 0) + enPlus.length;
  const toutes = [
    ...recettes,
    ...enPlus.map((f) => ({
      genre: "recette" as const,
      slug: f.slug,
      titre: f.titre,
      sous_titre: f.accroche,
      region_id: f.region,
      donnees: { origine: f.origine.join(" · "), minutes: f.preparation_min + f.cuisson_min },
      score: 1,
      nom_trouve: null,
      total,
    })),
  ];
  return [
    ...toutes.slice(0, parGenre).map((r) => ({ ...r, total })),
    ...sures.filter((r) => r.genre !== "recette"),
  ];
}

/** Même chose pour « Avec ce que j'ai » : le titre, ce qui manque et ce qui remplace. */
export async function trouveesDansLaLangue(
  trouvees: RecetteTrouvee[],
  langue: Langue,
): Promise<RecetteTrouvee[]> {
  if (langue === "fr") return trouvees;
  const fiches = new Map((await toutesLesFiches(langue)).map((f) => [`${f.region}/${f.slug}`, f]));
  const nommer = <M extends { slug: string; nom: string }>(m: M): M => ({
    ...m,
    nom: entreeParSlug(m.slug, langue)?.nom ?? m.nom,
  });
  /** La base donne le texte français du remplaçant : même place dans la liste traduite. */
  const remplacant = (slug: string, par: string) => {
    const place = entreeParSlug(slug, "fr")?.remplacer.findIndex((r) => r.texte === par) ?? -1;
    return entreeParSlug(slug, langue)?.remplacer[place]?.texte ?? par;
  };
  return trouvees.map((r) => ({
    ...r,
    titre: fiches.get(`${r.region_id}/${r.slug}`)?.titre ?? r.titre,
    remplaces: r.remplaces.map((m) => ({ ...nommer(m), par: remplacant(m.slug, m.par) })),
    manques: r.manques.map(nommer),
  }));
}
