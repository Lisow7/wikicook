import "server-only";
import { dureesDe } from "@/lib/domain/choix";
import { fichesOriginales } from "./recettes";

type Durees = ReturnType<typeof dureesDe>;

/** Durées des recettes trouvées par la recherche : la base ne connaît pas leur temps d'attente. */
export async function dureesParAdresse(): Promise<Map<string, Durees>> {
  return new Map((await fichesOriginales()).map((f) => [`${f.region}/${f.slug}`, dureesDe(f)]));
}
