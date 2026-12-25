import { expect, test } from "@playwright/test";

// Plan du site et liens entre langues (hreflang) : aucune adresse annoncée ne doit mener à une 404.
test.describe("référencement", () => {
  test("chaque adresse du plan du site répond", async ({ request }) => {
    // Quand d'autres tests viennent d'écrire en base, toutes les pages sont refaites une par une.
    test.slow();
    const xml = await (await request.get("/sitemap.xml")).text();
    const adresses = [...xml.matchAll(/(?:<loc>|href=")https:\/\/wikicook\.fr([^<"]*)/g)].map(
      (m) => m[1] ?? "",
    );
    expect(adresses.length).toBeGreaterThan(100);
    // Par lots de 8 : une par une, les 150 pages prennent la moitié du temps permis.
    const chemins = [...new Set(adresses)];
    for (let i = 0; i < chemins.length; i += 8) {
      await Promise.all(
        chemins.slice(i, i + 8).map(async (chemin) => {
          const r = await request.get(chemin, { maxRedirects: 0 });
          expect(r.status(), chemin).toBe(200);
        }),
      );
    }
  });

  test("les langues d'une page passent par les métadonnées, avec les slugs traduits", async ({
    page,
  }) => {
    const r = await page.goto("/en/recipes/south-asia");
    // L'en-tête HTTP « Link » de next-intl annonçait /en/recipes/asie-du-sud (404).
    expect(r?.headers()["link"]).toBeUndefined();
    await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
      "href",
      "https://wikicook.fr/fr/recettes/asie-du-sud",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://wikicook.fr/en/recipes/south-asia",
    );

    // Une fiche traduite : chaque langue est sa propre référence et annonce l'autre.
    await page.goto("/en/recipes/south-asia/dal-tadka");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://wikicook.fr/en/recipes/south-asia/dal-tadka",
    );
    await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute(
      "href",
      "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka",
    );
  });
});
