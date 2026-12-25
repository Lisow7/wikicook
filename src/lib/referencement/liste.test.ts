import { expect, it } from "vitest";
import { listeJsonLd } from "./liste";

it("numérote les adresses d'une liste de recettes", () => {
  const liste = listeJsonLd("Toutes les recettes", "https://wikicook.fr/fr/recettes", [
    "https://wikicook.fr/fr/recettes/europe/crepes",
    "https://wikicook.fr/fr/recettes/afrique/mafe",
  ]);
  expect(liste).toMatchObject({ "@type": "ItemList", numberOfItems: 2 });
  expect(liste.itemListElement[1]).toEqual({
    "@type": "ListItem",
    position: 2,
    url: "https://wikicook.fr/fr/recettes/afrique/mafe",
  });
});
