/**
 * Partage de la page par le navigateur, sinon copie de son adresse. Rien si la personne annule.
 */
export async function partagerPage(titre: string): Promise<"copie" | "impossible" | null> {
  const url = window.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: titre, url });
      return null;
    } catch (e) {
      if ((e as Error).name === "AbortError") return null;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copie";
  } catch {
    return "impossible";
  }
}
