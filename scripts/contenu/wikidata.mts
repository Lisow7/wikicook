/**
 * Copie datée des noms Wikidata du lexique (CA5.2) : libellés et alias des entrées qui ont un
 * identifiant Q, dans les langues de LANGUES_WIKIDATA. Écrit `content/lexique/wikidata.json`.
 * Lancé à la main quand on ajoute des entrées : `npm run contenu:wikidata`.
 * Le site ne dépend jamais de Wikidata pendant une visite : il lit cette copie à la construction.
 * Données Wikidata sous licence CC0.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  LANGUES_WIKIDATA,
  lireLexique,
  type CopieWikidata,
} from "../../src/lib/contenu/lireLexique.ts";

const API = "https://www.wikidata.org/w/api.php";
const PAR_APPEL = 50; // limite de l'API wbgetentities

const reponse = z.object({
  entities: z.record(
    z.string(),
    z.object({
      id: z.string().optional(),
      missing: z.string().optional(),
      labels: z.record(z.string(), z.object({ value: z.string() })).optional(),
      aliases: z.record(z.string(), z.array(z.object({ value: z.string() }))).optional(),
    }),
  ),
});

/** Ne garde que les langues voulues, sans doublon, triées : la copie change peu d'un import à l'autre. */
export function transformer(brut: unknown): CopieWikidata["entites"] {
  const donnees = reponse.parse(brut);
  const entites: CopieWikidata["entites"] = {};
  for (const [id, e] of Object.entries(donnees.entities)) {
    if (e.missing !== undefined) throw new Error(`${id} : introuvable sur Wikidata`);
    const libelles: Record<string, string> = {};
    const alias: Record<string, string[]> = {};
    for (const l of LANGUES_WIKIDATA) {
      const libelle = e.labels?.[l]?.value.trim();
      if (libelle) libelles[l] = libelle.slice(0, 200);
      const liste = [...new Set((e.aliases?.[l] ?? []).map((a) => a.value.trim()).filter(Boolean))]
        .map((a) => a.slice(0, 200))
        .slice(0, 30);
      if (liste.length) alias[l] = liste;
    }
    entites[id] = { libelles, alias };
  }
  return entites;
}

/** Un appel poli : on attend et on réessaie si Wikidata demande de ralentir (429, 503). */
async function appeler(url: URL, essai = 1): Promise<unknown> {
  const r = await fetch(url, {
    headers: {
      "User-Agent":
        "wikicook-lexique/1.0 (https://wikicook.fr ; import de noms, une fois par mise à jour)",
    },
    signal: AbortSignal.timeout(30_000),
  });
  if ((r.status === 429 || r.status === 503) && essai < 5) {
    const attente = Math.min(120, Number(r.headers.get("Retry-After")) || 10 * essai);
    console.warn(`Wikidata demande d’attendre ${attente} s…`);
    await new Promise((ok) => setTimeout(ok, attente * 1000));
    return appeler(url, essai + 1);
  }
  if (!r.ok) throw new Error(`Wikidata a répondu ${r.status}`);
  return r.json();
}

async function telecharger(ids: string[]): Promise<CopieWikidata["entites"]> {
  const entites: CopieWikidata["entites"] = {};
  for (let i = 0; i < ids.length; i += PAR_APPEL) {
    const url = new URL(API);
    url.search = new URLSearchParams({
      action: "wbgetentities",
      ids: ids.slice(i, i + PAR_APPEL).join("|"),
      props: "labels|aliases",
      languages: LANGUES_WIKIDATA.join("|"),
      format: "json",
    }).toString();
    Object.assign(entites, transformer(await appeler(url)));
  }
  return Object.fromEntries(Object.entries(entites).sort(([a], [b]) => a.localeCompare(b)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dossier = fileURLToPath(new URL("../../content/lexique", import.meta.url));
  const { entrees } = lireLexique(dossier);
  const ids = [...new Set(entrees.flatMap((e) => (e.wikidata ? [e.wikidata] : [])))].sort();
  const copie: CopieWikidata = {
    source: "https://www.wikidata.org",
    licence: "CC0",
    copie_du: new Date().toISOString().slice(0, 10),
    entites: await telecharger(ids),
  };
  const chemin = `${dossier}/wikidata.json`;
  const avant = (() => {
    try {
      return readFileSync(chemin, "utf8");
    } catch {
      return "";
    }
  })();
  writeFileSync(chemin, `${JSON.stringify(copie, null, 2)}\n`);
  console.warn(
    `Wikidata : ${ids.length} entités copiées${avant ? " (copie précédente remplacée)" : ""}.`,
  );
}
