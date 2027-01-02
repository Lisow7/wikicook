import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DAL = "/fr/recettes/asie-du-sud/dal-tadka";
const etroit = (largeur: number) => largeur < 600;

test.beforeEach(async ({ page }) => {
  await page.goto(DAL);
});

test("la fiche s'affiche avec son en-tête, sans marque tant qu'elle n'est pas vérifiée", async ({
  page,
  viewport,
}) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dal tadka");
  await expect(page.locator("main")).not.toContainText(/brouillon|à relire/i);
  await expect(page.locator("main summary", { hasText: "Vérifiée" })).toHaveCount(0);
  await expect(page.getByRole("list", { name: "En bref" })).toContainText("Végétarien");
  await expect(page.locator("main")).not.toContainText(/testée/i);
  // Téléphone (planche F16) : le retour de l'en-tête remplace le fil d'Ariane.
  const chemin = etroit(viewport?.width ?? 0)
    ? page.getByRole("banner")
    : page.getByRole("navigation", { name: "Fil d’Ariane" });
  await expect(chemin.getByRole("link", { name: "Asie du Sud" })).toHaveAttribute(
    "href",
    "/fr/recettes/asie-du-sud",
  );
});

test("les quantités suivent le nombre de personnes, dans les ingrédients et les étapes", async ({
  page,
  viewport,
}) => {
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  await plus.click();
  await plus.click();
  await expect(page.locator("output")).toContainText("Pour 6 personnes");
  await expect(page.getByText("300 g", { exact: true })).toBeVisible();
  if (etroit(viewport?.width ?? 0)) await page.getByRole("tab", { name: "Étapes" }).click();
  await expect(page.locator("#etape-1 strong")).toHaveText("300 g de toor dal");
  await expect(page.locator("#etape-6")).toContainText("à goûter : sel");
});

test("au-delà du double, un avertissement sur les temps apparaît", async ({ page }) => {
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  for (let i = 0; i < 5; i++) await plus.click();
  await expect(page.getByText(/plus que doublé/)).toBeVisible();
});

test("la table est retenue sur l'appareil", async ({ page }) => {
  await page.getByRole("button", { name: "Une personne de moins" }).click();
  await page.getByRole("button", { name: "Retenir 3 personnes pour ma table" }).click();
  await expect(page.getByText("C’est noté, sur cet appareil seulement.")).toBeVisible();
  await page.reload();
  await expect(page.locator("output")).toContainText("Pour 3 personnes");
  await expect(page.getByText("Quantités adaptées à votre table.")).toBeVisible();
});

test("les allergènes viennent des ingrédients ; toucher une étiquette montre la cause", async ({
  page,
}) => {
  await expect(page.getByRole("group", { name: "Contient" }).getByRole("button")).toHaveText([
    /^Gluten/,
    /^Lait/,
  ]);
  const traces = page.getByRole("group", { name: /Traces possibles/ });
  await expect(traces.getByRole("button")).toHaveText([/^Céleri/, /^Moutarde/]);
  const gluten = page.getByRole("button", { name: "Gluten", exact: true });
  await gluten.click();
  await expect(gluten).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#explication").getByText("Gluten : asa-fœtida")).toBeVisible();
  await expect(
    page.getByRole("paragraph").filter({ hasText: "asa-fœtida → 1 gousse d’ail en plus" }),
  ).toBeVisible();
  await expect(page.locator("[data-cause]")).toHaveCount(1);
  await expect(page.locator("[data-cause]")).toContainText("asa-fœtida");
  // Une autre étiquette remplace la première ; la toucher encore referme.
  await page.getByRole("button", { name: "Lait" }).click();
  await expect(gluten).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-cause]")).toHaveCount(2);
  await page.getByRole("button", { name: "Lait" }).click();
  await expect(page.locator("[data-cause], [data-efface]")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/sans allergène/i);
});

test("« Plus » range les actions rares, et ouvre les sources", async ({ page }) => {
  await page.getByRole("button", { name: "Plus d’actions" }).click();
  const plus = page.getByRole("dialog", { name: "Dal tadka" });
  await expect(plus.getByRole("link", { name: /Proposer une modification/ })).toBeVisible();
  await expect(plus.getByRole("link", { name: /Signaler un problème/ })).toBeVisible();
  await plus.getByRole("button", { name: /Sources/ }).click();
  const sources = page.getByRole("region", { name: "Sources" });
  await expect(sources.getByRole("link")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(sources).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(plus).toBeHidden();
});

test("impression : étapes, astuces et sources, sans les boutons", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Garder" })).toBeEnabled();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText(/Rincer/)).toBeVisible();
  await expect(page.getByText(/^jusqu’à ce que l’eau soit presque claire$/)).toBeVisible();
  await expect(page.getByText("Les lentilles restent dures.")).toBeVisible();
  await expect(page.getByText("Punjabi dal tadka")).toBeVisible();
  await expect(page.getByText(/des épices saisies dans une matière grasse/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Garder" })).toBeHidden();
});

test("téléphone : onglets ; dès 600 px : côte à côte", async ({ page, viewport }) => {
  const etapes = page.getByRole("heading", { name: /Temps 1/ });
  if (etroit(viewport?.width ?? 0)) {
    await expect(etapes).toBeHidden();
    await page.getByRole("tab", { name: "Étapes" }).click();
  } else {
    await expect(page.getByRole("tab", { name: "Étapes" })).toBeHidden();
  }
  await expect(etapes).toBeVisible();
});

test("les données structurées Recipe sont complètes", async ({ page, request }) => {
  const blocs = await page.locator('script[type="application/ld+json"]').allTextContents();
  const [ld, fil] = blocs.map((b) => JSON.parse(b));
  expect(ld["@type"]).toBe("Recipe");
  expect(ld.name).toBe("Dal tadka");
  expect(ld.recipeIngredient).toHaveLength(19);
  expect(ld.recipeInstructions).toHaveLength(3);
  expect(fil["@type"]).toBe("BreadcrumbList");
  // La photo du plat, dans les trois formats que Google demande, puis celle des liens partagés.
  const partage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ld.image.map((i: { url: string }) => i.url)).toContain(partage);
  expect(ld.image).toHaveLength(3);
  for (const { url } of ld.image) {
    const image = await request.get(new URL(url).pathname);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/jpeg");
  }
});

test("aucune violation d'accessibilité, en clair et en sombre, onglets ouverts", async ({
  page,
}) => {
  await page.locator("details").evaluateAll((ds) => ds.forEach((d) => d.setAttribute("open", "")));
  await page.getByRole("button", { name: "Gluten" }).click();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const onglet of ["Étapes", "Astuces", "Ingrédients"]) {
      const tab = page.getByRole("tab", { name: onglet });
      if (await tab.isVisible()) await tab.click();
      const resultat = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(resultat.violations.map((v) => `${colorScheme}/${onglet} : ${v.id}`)).toEqual([]);
    }
    await page.getByRole("button", { name: "Plus d’actions" }).click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${colorScheme}/plus : ${v.id}`)).toEqual([]);
    await page.keyboard.press("Escape");
  }
});

test("les cibles tactiles font au moins 44 px de haut", async ({ page, viewport }) => {
  if (etroit(viewport?.width ?? 0)) await page.getByRole("tab", { name: "Astuces" }).click();
  const hauteurs = await page
    .locator("main button:visible, main summary:visible, main nav a:visible, header a:visible")
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(Math.min(...hauteurs)).toBeGreaterThanOrEqual(44);
});

test("aucune erreur dans la console", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(erreurs).toEqual([]);
});

test("en anglais, la recette est traduite, avec ses étiquettes, et se cuisine", async ({
  page,
}) => {
  await page.goto("/en/recipes/south-asia/dal-tadka");
  await expect(page.getByText("Shown in French for now.")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
  await expect(page.locator("main")).toContainText("Rinse 200 g toor dal in cold water.");
  await expect(page.locator("main")).toContainText("until the water is almost clear");
  await expect(page.locator("main")).toContainText("3 days in the fridge");
  await page.getByRole("link", { name: /^Cook/ }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/en\/cook\/south-asia\/dal-tadka$/);
  await expect(page.getByRole("heading", { level: 2 }).first()).toContainText("Dal tadka");
});

test("une fiche inconnue donne la page introuvable", async ({ page }) => {
  const reponse = await page.goto("/fr/recettes/asie-du-sud/inconnue");
  expect(reponse?.status()).toBe(404);
});

test("l'alcool et le matériel sont sur la fiche, avec un remplacement sans alcool", async ({
  page,
}) => {
  await page.goto("/fr/recettes/europe/coq-au-vin");
  await page.getByRole("button", { name: "Avec de l’alcool" }).click();
  const explication = page.locator("#explication");
  await expect(explication).toContainText("bouillon de volaille et 2 c. à soupe de vinaigre");
  await expect(explication).toContainText("il reste un peu d’alcool");
  await expect(page.getByRole("region", { name: "Matériel" })).toContainText(/Cocotte/);
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await expect(page.getByRole("button", { name: "Avec de l’alcool" })).toHaveCount(0);
});

test("le matériel s'imprime avec les ingrédients", async ({ page }) => {
  await page.goto("/fr/recettes/asie-du-sud/butter-chicken");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("region", { name: "Matériel" })).toBeVisible();
});
