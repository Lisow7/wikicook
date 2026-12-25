import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import type { Langue } from "@/lib/contenu/regions";
import type { Fiche } from "@/lib/contenu/schema";
import { estDuSouci, lireSoucis, type Souci } from "@/lib/contenu/soucis";
import { fichesOriginales, toutesLesFiches } from "./recettes";

export const lesSoucis = cache((): Souci[] =>
  lireSoucis(readFileSync(join(process.cwd(), "content", "soucis.yaml"), "utf8")),
);

export type ConseilDeFiche = { fiche: Fiche; probleme: string; solution: string };

/**
 * Ce que nos recettes disent de ce souci : leurs phrases, dans la langue de la page. Le rangement se
 * fait sur le français ; une traduction garde l'ordre des problèmes, on y prend la même place.
 */
export async function conseilsDesFiches(souci: Souci, langue: Langue): Promise<ConseilDeFiche[]> {
  const [originales, lues] = await Promise.all([fichesOriginales(), toutesLesFiches(langue)]);
  const parAdresse = new Map(lues.map((f) => [`${f.region}/${f.slug}`, f]));
  return originales.flatMap((f) => {
    const place = f.si_ca_rate.findIndex((x) => estDuSouci(souci, x.probleme));
    const fiche = parAdresse.get(`${f.region}/${f.slug}`);
    const conseil = fiche?.si_ca_rate[place];
    return fiche && conseil ? [{ fiche, ...conseil }] : [];
  });
}
