/** Fil d'Ariane pour les moteurs (schema.org/BreadcrumbList) : le même que sur la page. */
export function ariane(etapes: readonly (readonly [nom: string, adresse: string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: etapes.map(([name, item], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item,
    })),
  };
}
