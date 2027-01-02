import "server-only";
import { captureException } from "@sentry/nextjs";

/** Après une panne, la page refaite sans la base ne vit que ce temps (en secondes). */
const APRES_PANNE = 60;
/** Une alerte par minute au plus : une panne touche toutes les pages à la fois. */
const ENTRE_ALERTES = 60_000;
let derniereAlerte = 0;

function alerter(fonction: string, e: unknown): void {
  if (Date.now() - derniereAlerte < ENTRE_ALERTES) return;
  derniereAlerte = Date.now();
  const nom = fonction.replace(/\?.*/, "");
  const raison = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  captureException(new Error(`Base illisible, ${nom} : ${raison}`));
}

/**
 * Appelle une fonction publique de la base, sans session. Le résultat est gardé jusqu'à ce que
 * `etiquette` soit revalidée, ou `revalidate` secondes au plus. Null : base pas encore migrée
 * (fonction absente) ou indisponible.
 *
 * En panne, un second essai suit aussitôt avec une durée de vie courte. Next.js retient la plus
 * courte de la page : sans elle, une page refaite pendant la panne perdrait son bandeau « Allergène
 * en vérification » et garderait un ancien texte jusqu'à 24 heures.
 */
export async function lireBase(
  fonction: string,
  etiquette: string,
  revalidate?: number,
): Promise<unknown[] | null> {
  const url = process.env.SUPABASE_URL?.trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/, "");
  const cle = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !cle) return null;
  const appeler = async (duree?: number) => {
    const r = await fetch(`${url}/rest/v1/rpc/${fonction}`, {
      method: "POST",
      headers: { apikey: cle, Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: "{}",
      cache: "force-cache",
      next: { tags: [etiquette], ...(duree ? { revalidate: duree } : {}) },
      signal: AbortSignal.timeout(10_000),
    });
    // Fonction absente : la base attend sa mise à jour, ce n'est pas une panne.
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const lu = (await r.json()) as unknown;
    return Array.isArray(lu) ? lu : null;
  };
  try {
    return await appeler(revalidate);
  } catch {
    try {
      return await appeler(Math.min(APRES_PANNE, revalidate ?? APRES_PANNE));
    } catch (e) {
      alerter(fonction, e);
      return null;
    }
  }
}
