import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DAL = "/fr/recettes/asie-du-sud/dal-tadka";
const etroit = (largeur: number) => largeur < 600;

test.beforeEach(async ({ page }) => {
  await page.goto(DAL);
});

test("la fiche s'affiche avec son en-tête et son statut honnête", async ({ page, viewport }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dal tadka");
  await expect(page.getByText("Brouillon · pas encore relue")).toBeVisible();
  await expect(page.getByText("Aucun avis pour l’instant")).toBeVisible();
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

test("téléphone : onglets ; dès 600 px : deux colonnes", async ({ page, viewport }) => {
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
  const brut = await page.locator('script[type="application/ld+json"]').textContent();
  const ld = JSON.parse(brut ?? "{}");
  expect(ld["@type"]).toBe("Recipe");
  expect(ld.name).toBe("Dal tadka");
  expect(ld.recipeIngredient).toHaveLength(19);
  expect(ld.recipeInstructions).toHaveLength(3);
  const image = await request.get(new URL(ld.image[0]).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("aucune violation d'accessibilité, en clair et en sombre, onglets ouverts", async ({
  page,
}) => {
  await page.locator("details").evaluateAll((ds) => ds.forEach((d) => d.setAttribute("open", "")));
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const onglet of ["Ingrédients", "Étapes"]) {
      const tab = page.getByRole("tab", { name: onglet });
      if (await tab.isVisible()) await tab.click();
      const resultat = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(resultat.violations.map((v) => `${colorScheme}/${onglet} : ${v.id}`)).toEqual([]);
    }
  }
});

test("les cibles tactiles font au moins 44 px de haut", async ({ page }) => {
  const hauteurs = await page
    .locator("main button:visible, main summary, main nav a:visible, header a:visible")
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

test("en anglais, la fiche non traduite renvoie vers la version française", async ({ page }) => {
  await page.goto("/en/recipes/south-asia/dal-tadka");
  await expect(page.getByText(/not available in English yet/)).toBeVisible();
  await page.getByRole("link", { name: "Read the original version" }).click();
  await expect(page).toHaveURL(DAL);
});

test("une fiche inconnue donne la page introuvable", async ({ page }) => {
  const reponse = await page.goto("/fr/recettes/asie-du-sud/inconnue");
  expect(reponse?.status()).toBe(404);
});
