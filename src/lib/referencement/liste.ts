/**
 * Données structurées schema.org/ItemList d'une page qui liste des recettes : seulement leurs
 * adresses, car chaque fiche porte ses propres données.
 */
export function listeJsonLd(nom: string, adresse: string, adresses: readonly string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: nom,
    url: adresse,
    numberOfItems: adresses.length,
    itemListElement: adresses.map((url, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url,
    })),
  };
}
