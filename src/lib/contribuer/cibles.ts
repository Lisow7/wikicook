import type { Fiche } from "@/lib/contenu/schema";
import { etapeEnTexte, segmenterEtape } from "@/lib/domain/doses";

/**
 * Les parties d'une fiche qu'on peut signaler (« Où », planche J5 A3), avec le passage cité
 * pour préremplir « Ce qui est écrit ». Les étapes sont numérotées comme sur la fiche (1 à n).
 */
export type Cible =
  | {
      valeur: string;
      genre: "entete" | "temps" | "sources" | "photo" | "page" | "autre";
      cite?: string;
    }
  | { valeur: string; genre: "ingredient"; nom: string; cite: string }
  | { valeur: string; genre: "etape"; numero: number; debut: string; cite: string };

const MAX_CITE = 300;

function court(texte: string, max: number): string {
  return texte.length > max ? `${texte.slice(0, max - 1).trimEnd()}…` : texte;
}

export function ciblesDe(fiche: Fiche): Cible[] {
  const parId = new Map(fiche.ingredients.flatMap((g) => g.liste).map((i) => [i.id, i]));
  const cibles: Cible[] = [
    { valeur: "entete", genre: "entete", cite: court(fiche.titre, MAX_CITE) },
  ];
  cibles.push({ valeur: "temps", genre: "temps" });
  const vus = new Set<string>();
  for (const i of parId.values()) {
    if (vus.has(i.id)) continue;
    vus.add(i.id);
    const detail = i.detail ? ` (${i.detail})` : "";
    cibles.push({
      valeur: `ingredient:${i.id}`,
      genre: "ingredient",
      nom: i.nom,
      cite: court(`${i.quantite} ${i.unite} ${i.nom}${detail}`, MAX_CITE),
    });
  }
  let numero = 0;
  fiche.temps.forEach((t, it) => {
    t.etapes.forEach((e, ie) => {
      numero += 1;
      const texte = etapeEnTexte(segmenterEtape(e.texte, parId, 1, fiche.langue));
      cibles.push({
        valeur: `etape:${it + 1}:${ie + 1}`,
        genre: "etape",
        numero,
        debut: court(texte, 40),
        cite: court(texte, MAX_CITE),
      });
    });
  });
  cibles.push({ valeur: "sources", genre: "sources" }, { valeur: "page", genre: "page" });
  return cibles;
}
