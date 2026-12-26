/**
 * Sérialise pour une balise <script type="application/ld+json"> : `<`, `>` et `&` sont échappés,
 * ainsi qu'U+2028 et U+2029, pour qu'aucun texte ne puisse fermer la balise (XSS).
 */
export function serialiserJsonLd(donnees: unknown): string {
  return JSON.stringify(donnees)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
