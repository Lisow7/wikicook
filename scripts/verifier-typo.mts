/**
 * Typographie française des textes du site (charte éditoriale) :
 * apostrophe typographique ’, espace fine insécable avant ? ! : ; et insécable dans « ».
 * Lancé en CI : `npm run check:typo`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

type Arbre = { [cle: string]: string | Arbre };

export function fautes(arbre: Arbre, prefixe = ""): string[] {
  return Object.entries(arbre).flatMap(([cle, valeur]) => {
    const chemin = `${prefixe}${cle}`;
    if (typeof valeur !== "string") return fautes(valeur, `${chemin}.`);
    const trouvees: string[] = [];
    if (valeur.includes("'")) trouvees.push(`${chemin} : apostrophe droite ' → ’`);
    if (/(^|[^  ])[?!;:](\s|$)/.test(valeur))
      trouvees.push(`${chemin} : espace insécable manquante avant ? ! : ;`);
    if (/«[^\u00a0\u202f]|[^\u00a0\u202f]»/.test(valeur))
      trouvees.push(`${chemin} : espace insécable manquante dans « »`);
    return trouvees;
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const chemin = fileURLToPath(new URL("../messages/fr.json", import.meta.url));
  const liste = fautes(JSON.parse(readFileSync(chemin, "utf8")) as Arbre);
  if (liste.length) {
    console.error(liste.join("\n"));
    process.exit(1);
  }
  console.warn("Typographie : aucun écart dans fr.json.");
}
