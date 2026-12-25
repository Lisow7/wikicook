import "server-only";
import { cache } from "react";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import type { DemandeAffichee } from "@/lib/domain/demandes";
import { lireBase } from "./base";

const ETIQUETTE = "ardoise";
/** Les voix arrivent sans reconstruire la page à chaque fois : elle se relit au plus toutes les 5 min. */
const RELUE_APRES = 300;

const ligne = z.object({
  id: z.uuid(),
  nom: z.string().min(1).max(80),
  pays: z.string().max(60).nullable(),
  statut: z.enum(["listed", "writing"]),
  voix: z.number().int().min(0),
});

/**
 * Les recettes demandées, la plus voulue d'abord. Null tant que la base ne connaît pas les
 * demandes (ou ne répond pas) : le site ne propose alors pas d'en faire.
 */
export const ardoise = cache(async (): Promise<DemandeAffichee[] | null> => {
  const lignes = await lireBase("ardoise", ETIQUETTE, RELUE_APRES);
  return (
    lignes?.flatMap((l) => {
      const lue = ligne.safeParse(l);
      return lue.success ? [lue.data] : [];
    }) ?? null
  );
});

/**
 * Peut-on demander une recette ? Relu au plus toutes les heures : une page qui ne montre pas les
 * voix n'a pas à être reconstruite avec elles.
 */
export async function ardoiseOuverte(): Promise<boolean> {
  return (await lireBase("ardoise", ETIQUETTE, 3600)) !== null;
}

/** Un relecteur vient d'afficher, de réunir ou de retirer une demande. */
export function ardoiseChangee(): void {
  revalidateTag(ETIQUETTE, { expire: 0 });
}
