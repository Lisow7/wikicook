import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// « Sauver mon plat » (planche « Surprendre, sauver, prévoir », validée le 25/12/2026) : douze
// soucis, chacun sa page, et la même aide dans le mode cuisine sans quitter la recette.

const CUISINER = "/fr/cuisiner/asie-du-sud/dal-tadka";
const bouton = (page: Page, nom: string | RegExp) => page.getByRole("button", { name: nom });
const feuille = (page: Page, nom: string) => page.getByRole("dialog", { name: nom });

async function sansDefaut(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id} : ${v.help}`)).toEqual([]);
}

test("de la casserole au geste, puis à la recette", async ({ page }) => {
  await page.goto("/fr/sauver-mon-plat");
  await expect(page.locator("main li")).toHaveCount(12);
  await page.getByRole("link", { name: "Trop épais" }).click();
  await expect(page).toHaveURL("/fr/sauver-mon-plat/trop-epais");
  await expect(page).toHaveTitle(/^Sauce trop épaisse/);
  await expect(page.getByText("Maintenant", { exact: true })).toBeVisible();
  // Les phrases viennent des recettes elles-mêmes.
  await expect(page.locator("main li", { hasText: "Dal tadka" })).toContainText(
    "Le dal est trop épais. Ajoutez de l’eau chaude",
  );
  await page.getByRole("link", { name: "Dal tadka" }).click();
  await expect(page).toHaveURL("/fr/recettes/asie-du-sud/dal-tadka");
});

test("en anglais, l'adresse et les conseils des recettes sont traduits", async ({ page }) => {
  await page.goto("/en/rescue-my-dish/too-thick");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Too thick");
  await expect(page.locator("main li", { hasText: "Dal tadka" })).toContainText("too thick");
  await page.getByRole("contentinfo").getByRole("link", { name: "Français" }).click();
  await expect(page).toHaveURL("/fr/sauver-mon-plat/trop-epais");
  expect((await page.goto("/en/rescue-my-dish/trop-epais"))?.status()).toBe(404);
});

test("« Ça tourne mal ? » : la recette d'abord, puis les douze soucis, hors connexion", async ({
  page,
  context,
}) => {
  await page.goto(CUISINER);
  await page.locator("[data-pret]").waitFor();
  await expect(bouton(page, /^Ça tourne mal/)).toBeHidden();
  await bouton(page, /^C’est parti/).click();
  await context.setOffline(true);

  await bouton(page, /^Ça tourne mal/).click();
  const secours = feuille(page, "Ça tourne mal ?");
  await expect(secours.getByText("Le dal est trop épais.")).toBeVisible();
  await secours.getByRole("button", { name: "Trop salé" }).click();
  await expect(feuille(page, "Trop salé").getByText(/^Allongez avec du non salé/)).toBeVisible();
  // Les flèches du clavier, dans la feuille, ne changent pas d'étape.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Étape 1 sur");

  await bouton(page, /Un autre souci$/).click();
  await expect(feuille(page, "Trop salé")).toBeHidden();
  await expect(secours).toBeVisible();
  await secours.getByRole("button", { name: "Fermer" }).click();
  await expect(secours).toBeHidden();
  await context.setOffline(false);
});

test("la recherche reconnaît un souci", async ({ page }) => {
  await page.goto("/fr/recherche");
  await expect(page.getByRole("link", { name: /^Sauver mon plat/ })).toBeVisible();
  await page.goto("/fr/recherche?q=ma+sauce+trop+liquide");
  await page.getByRole("link", { name: /^Trop liquide/ }).click();
  await expect(page).toHaveURL("/fr/sauver-mon-plat/trop-liquide");
  await page.goto("/fr/recherche?q=dal");
  await expect(page.locator('main a[href*="sauver-mon-plat"]')).toHaveCount(0);
});

test("« Si ça rate », dans une recette, mène aux autres soucis", async ({ page }) => {
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  // Sur ordinateur, les astuces sont déjà à l'écran : pas d'onglet.
  const astuces = page.getByRole("tab", { name: "Astuces" });
  if (await astuces.isVisible()) await astuces.click();
  await page.getByRole("link", { name: /Sauver mon plat/ }).click();
  await expect(page).toHaveURL("/fr/sauver-mon-plat");
});

test("sans défaut d'accessibilité, en clair et en sombre", async ({ page }) => {
  test.slow();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const adresse of ["/fr/sauver-mon-plat", "/fr/sauver-mon-plat/pas-assez-cuit"]) {
      await page.goto(adresse);
      await sansDefaut(page);
    }
    await page.goto(CUISINER);
    await page.locator("[data-pret]").waitFor();
    if (await bouton(page, /^C’est parti/).isVisible()) await bouton(page, /^C’est parti/).click();
    await bouton(page, /^Ça tourne mal/).click();
    await sansDefaut(page);
    await feuille(page, "Ça tourne mal ?").getByRole("button", { name: "Encore dur" }).click();
    await sansDefaut(page);
  }
});
