/**
 * Vérifie `package-lock.json` : chaque paquet vient du registre npm officiel, avec son empreinte.
 * Une PR venue de l'extérieur pourrait sinon y glisser l'adresse d'un paquet piégé, peu visible
 * dans un fichier de plusieurs milliers de lignes. Lancé en CI : `npm run check:verrou`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Paquet {
  resolved?: string;
  integrity?: string;
  link?: boolean;
}

const REGISTRE = "https://registry.npmjs.org/";

/** Les paquets suspects, avec la raison. La racine du projet (« ») n'a pas d'adresse. */
export function problemes(paquets: Record<string, Paquet>): string[] {
  return Object.entries(paquets).flatMap(([chemin, p]) => {
    if (chemin === "") return [];
    if (p.link) return [`${chemin} : lien vers un dossier local`];
    if (!p.resolved?.startsWith(REGISTRE))
      return [`${chemin} : ne vient pas du registre npm (${p.resolved ?? "adresse absente"})`];
    if (!p.integrity?.startsWith("sha512-")) return [`${chemin} : empreinte sha512 absente`];
    return [];
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const chemin = fileURLToPath(new URL("../package-lock.json", import.meta.url));
  const verrou = JSON.parse(readFileSync(chemin, "utf8")) as { packages: Record<string, Paquet> };
  const trouves = problemes(verrou.packages);
  if (trouves.length) {
    console.error(`package-lock.json refusé :\n${trouves.join("\n")}`);
    process.exit(1);
  }
  console.warn("Dépendances : toutes viennent du registre npm, avec leur empreinte.");
}
