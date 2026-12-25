import "server-only";
import { join } from "node:path";
import { lireTraductions } from "@/lib/contenu/lireTraductions";
import type { Textes } from "@/lib/contenu/traduction";

let lues: Map<string, Textes> | undefined;
const AUCUNE: Textes = new Map();

/** Traductions anglaises du dépôt, lues une seule fois : elles ne changent qu'avec le site. */
export function textesAnglais(adresse: string): Textes {
  lues ??= lireTraductions(join(process.cwd(), "content", "traductions", "en"));
  return lues.get(adresse) ?? AUCUNE;
}
