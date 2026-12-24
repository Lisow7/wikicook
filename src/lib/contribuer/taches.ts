import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/** Clé des tâches planifiées, envoyée par Vercel. Trop courte ou absente : aucune tâche. */
function cle(): string | null {
  const lue = process.env.CRON_SECRET?.trim() ?? "";
  return lue.length >= 16 ? lue : null;
}

/**
 * Le résumé du jour est-il branché ? Sinon, chaque signalement prévient tout de suite, comme avant :
 * rien ne doit attendre un résumé qui ne partira pas.
 */
export const resumeBranche = (): boolean => cle() !== null;

/** L'appel vient-il bien du planificateur ? Comparaison à durée constante. */
export function appelPlanifie(requete: Request): boolean {
  const attendue = cle();
  if (!attendue) return false;
  const empreinte = (texte: string) => createHash("sha256").update(texte).digest();
  return timingSafeEqual(
    empreinte(requete.headers.get("authorization") ?? ""),
    empreinte(`Bearer ${attendue}`),
  );
}
