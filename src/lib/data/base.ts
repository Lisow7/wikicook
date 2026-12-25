import "server-only";

/**
 * Appelle une fonction publique de la base, sans session. Le résultat est gardé jusqu'à ce que
 * `etiquette` soit revalidée, ou `revalidate` secondes au plus. Null : base pas encore migrée
 * (fonction absente) ou indisponible.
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
  try {
    const r = await fetch(`${url}/rest/v1/rpc/${fonction}`, {
      method: "POST",
      headers: { apikey: cle, Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: "{}",
      cache: "force-cache",
      next: { tags: [etiquette], ...(revalidate ? { revalidate } : {}) },
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return null;
    const lu = (await r.json()) as unknown;
    return Array.isArray(lu) ? lu : null;
  } catch {
    return null;
  }
}
