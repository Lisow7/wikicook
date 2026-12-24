/**
 * Copie publique des fiches : lit /api/fiches/copie et écrit un fichier par fiche dans un dossier.
 * Lancé chaque semaine par .github/workflows/copie-fiches.yml, sans dépendance à installer :
 *   node --experimental-strip-types scripts/contenu/copie.mts <dossier> [adresse]
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ADRESSE = "https://wikicook.fr/api/fiches/copie";
const NOM = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const objet = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};

/** Les fichiers à écrire (chemin → texte). Une réponse inattendue arrête tout. */
export function fichiers(recu: unknown): Map<string, string> {
  const liste = objet(recu).fiches;
  if (!Array.isArray(liste) || liste.length === 0) throw new Error("aucune fiche reçue");
  const sortie = new Map<string, string>();
  const lignes: string[] = [];
  for (const recue of liste) {
    const { page, historique, fiche } = objet(recue);
    const { region, slug, titre } = objet(fiche);
    // Ces noms deviennent des chemins : rien d'autre que des lettres, des chiffres et des tirets.
    if (typeof region !== "string" || !NOM.test(region)) throw new Error("région inattendue");
    if (typeof slug !== "string" || !NOM.test(slug)) throw new Error("adresse de fiche inattendue");
    const chemin = `fiches/${region}/${slug}.json`;
    sortie.set(chemin, `${JSON.stringify({ page, historique, fiche }, null, 2)}\n`);
    const nom = String(titre).replace(/[\\[\]()<>|`*_\n]/g, " ");
    lignes.push(`- [${nom}](${chemin}) : [auteurs et versions](${String(historique)})`);
  }
  sortie.set(
    "README.md",
    [
      "# Copie des fiches de WikiCook",
      "",
      "Une copie des recettes de [wikicook.fr](https://wikicook.fr), mise à jour chaque semaine quand",
      "une fiche a changé. Pour corriger une recette, utilisez le lien « Modifier » en bas de sa page :",
      "un changement fait ici serait effacé par la copie suivante.",
      "",
      "Licence : [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Citez WikiCook,",
      "avec un lien vers la page de la recette. Les auteurs sont dans l’historique de chaque fiche.",
      "",
      ...lignes.sort((a, b) => a.localeCompare(b, "fr")),
      "",
    ].join("\n"),
  );
  // Cette branche n'est pas un site : l'hébergeur ne doit rien construire.
  sortie.set("vercel.json", `${JSON.stringify({ git: { deploymentEnabled: false } }, null, 2)}\n`);
  return sortie;
}

async function principal(dossier: string, adresse: string) {
  const r = await fetch(adresse, { signal: AbortSignal.timeout(30_000) });
  // Le site en ligne peut avoir un peu de retard sur `dev` : on laisse la copie comme elle est.
  if (r.status === 404) return console.warn(`::warning::${adresse} n'est pas encore en ligne.`);
  if (!r.ok) throw new Error(`${adresse} a répondu ${r.status}`);
  const aEcrire = fichiers(await r.json());
  // Une fiche retirée du site disparaît aussi de la copie (elle reste dans l'historique de git).
  rmSync(join(dossier, "fiches"), { recursive: true, force: true });
  for (const [chemin, texte] of aEcrire) {
    mkdirSync(dirname(join(dossier, chemin)), { recursive: true });
    writeFileSync(join(dossier, chemin), texte);
  }
  console.warn(`${aEcrire.size - 2} fiches copiées.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [, , dossier, adresse = ADRESSE] = process.argv;
  if (!dossier) throw new Error("dossier de sortie manquant");
  await principal(dossier, adresse);
}
