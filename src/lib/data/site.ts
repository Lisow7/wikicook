import "server-only";
import { cache } from "react";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { ETATS, type EtatContributions } from "@/lib/domain/gestion";
import { lireBase } from "./base";

/** Ce que l'administrateur règle pour tout le site (planche « Garder la main »). */
const ETIQUETTE_SITE = "site";

/** Un changement refait les pages tout de suite ; relu chaque jour pour les écritures faites à côté. */
const RELU_APRES = 86400;

export interface EtatDuSite {
  contributions: EtatContributions;
  /** `cle` change avec chaque annonce : en fermer une ne ferme pas la suivante. */
  annonce: { cle: string; fr: string; en: string; lien: string | null; fin: number } | null;
}

const ligne = z.object({
  contributions: z.enum(ETATS),
  annonce_fr: z.string().nullable(),
  annonce_en: z.string().nullable(),
  lien: z.string().nullable(),
  publiee_le: z.string().nullable(),
  jusqu_au: z.string().nullable(),
});

/** Sans base, ou avant sa mise à jour : tout est ouvert, sans annonce. */
export const etatDuSite = cache(async (): Promise<EtatDuSite> => {
  const lu = ligne.safeParse((await lireBase("etat_du_site", ETIQUETTE_SITE, RELU_APRES))?.[0]);
  if (!lu.success) return { contributions: "open", annonce: null };
  const { contributions, annonce_fr: fr, annonce_en: en, lien, publiee_le, jusqu_au } = lu.data;
  return {
    contributions,
    annonce:
      fr && en && publiee_le && jusqu_au
        ? { cle: String(Date.parse(publiee_le)), fr, en, lien, fin: Date.parse(jusqu_au) }
        : null,
  };
});

export function siteChange(): void {
  revalidateTag(ETIQUETTE_SITE, { expire: 0 });
}
