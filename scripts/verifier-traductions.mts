/**
 * Vérifie que fr.json et en.json ont exactement les mêmes clés (SPEC § 10.2).
 * Lancé en CI : `npm run check:i18n`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

type Arbre = { [cle: string]: string | Arbre };

export function cles(arbre: Arbre, prefixe = ""): string[] {
  return Object.entries(arbre).flatMap(([cle, valeur]) =>
    typeof valeur === "string" ? [`${prefixe}${cle}`] : cles(valeur, `${prefixe}${cle}.`),
  );
}

export function comparer(a: Arbre, b: Arbre): { absentesDeB: string[]; absentesDeA: string[] } {
  const ca = new Set(cles(a));
  const cb = new Set(cles(b));
  return {
    absentesDeB: [...ca].filter((c) => !cb.has(c)),
    absentesDeA: [...cb].filter((c) => !ca.has(c)),
  };
}

function lire(langue: string): Arbre {
  const chemin = fileURLToPath(new URL(`../messages/${langue}.json`, import.meta.url));
  return JSON.parse(readFileSync(chemin, "utf8")) as Arbre;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { absentesDeB, absentesDeA } = comparer(lire("fr"), lire("en"));
  if (absentesDeB.length || absentesDeA.length) {
    console.error("Clés manquantes dans en.json :", absentesDeB);
    console.error("Clés manquantes dans fr.json :", absentesDeA);
    process.exit(1);
  }
  console.warn("Traductions : fr et en ont les mêmes clés.");
}
