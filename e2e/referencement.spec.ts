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
    // Par lots de 8 : une par une, elles prendraient tout le temps permis.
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

  test("chaque page du plan a son titre, sa description et son adresse", async ({ request }) => {
    test.slow();
    const xml = await (await request.get("/sitemap.xml")).text();
    const adresses = [...xml.matchAll(/<loc>([^<]*)/g)].map((m) => m[1] ?? "");
    const vus = new Map<string, string>();
    const problemes: string[] = [];
    for (let i = 0; i < adresses.length; i += 8) {
      await Promise.all(
        adresses.slice(i, i + 8).map(async (adresse) => {
          const html = await (await request.get(new URL(adresse).pathname)).text();
          const lire = (balise: RegExp) => balise.exec(html)?.[1] ?? "";
          const langue = lire(/<html[^>]* lang="(\w+)"/);
          for (const [nom, valeur] of [
            ["titre", lire(/<title>([^<]*)/)],
            ["description", lire(/<meta name="description" content="([^"]*)/)],
          ] as const) {
            const cle = `${langue} ${nom} ${valeur}`;
            if (!valeur || vus.has(cle)) problemes.push(`${adresse} : ${nom} « ${valeur} »`);
            vus.set(cle, adresse);
          }
          if (lire(/<link rel="canonical" href="([^"]*)/) !== adresse)
            problemes.push(`${adresse} : adresse de référence`);
          if (html.split("<h1").length !== 2) problemes.push(`${adresse} : un seul h1`);
          if (!html.includes('property="og:image"'))
            problemes.push(`${adresse} : image de partage`);
        }),
      );
    }
    expect(problemes).toEqual([]);
  });

  test("l'accueil donne le nom du site, et les cartes de partage existent", async ({
    page,
    request,
  }) => {
    for (const langue of ["fr", "en"]) {
      await page.goto(`/${langue}`);
      const bloc = await page.locator('script[type="application/ld+json"]').textContent();
      expect(JSON.parse(bloc ?? "{}")["@graph"][0].name).toBe("WikiCook");
      const carte = await request.get(`/images/partage/site-${langue}.png`);
      expect(carte.headers()["content-type"]).toBe("image/png");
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
