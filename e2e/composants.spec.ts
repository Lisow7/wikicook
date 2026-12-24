import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/fr/composants");
});

test("aucune violation d'accessibilité dans les composants (clair et sombre)", async ({ page }) => {
  await page.locator("summary", { hasText: "Vérifiée" }).click();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const resultat = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(resultat.violations.map((v) => `${colorScheme} : ${v.id}`)).toEqual([]);
  }
});

test("les onglets se pilotent au clavier", async ({ page }) => {
  const ingredients = page.getByRole("tab", { name: "Ingrédients" });
  const etapes = page.getByRole("tab", { name: "Étapes" });
  await expect(ingredients).toHaveAttribute("aria-selected", "true");
  await ingredients.focus();
  await page.keyboard.press("ArrowRight");
  await expect(etapes).toBeFocused();
  await expect(etapes).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Rincer les lentilles");
  await page.keyboard.press("Home");
  await expect(ingredients).toHaveAttribute("aria-selected", "true");
});

test("les puces annoncent leur état", async ({ page }) => {
  const puce = page.getByRole("button", { name: "Sans lactose" });
  await expect(puce).toHaveAttribute("aria-pressed", "false");
  await puce.click();
  await expect(puce).toHaveAttribute("aria-pressed", "true");
});

test("le champ en erreur est relié à son message", async ({ page }) => {
  const champ = page.getByRole("textbox", { name: "Adresse e-mail" });
  await expect(champ).toHaveAttribute("aria-invalid", "true");
  await expect(champ).toHaveAccessibleDescription(/semble incomplète/);
});

test("le champ modifié le dit aux lecteurs d'écran", async ({ page }) => {
  const champ = page.getByRole("textbox", { name: "Titre de la fiche" });
  await expect(champ).toHaveAccessibleDescription("Modifié");
});

test("la puce retirable se retire et se rajoute", async ({ page }) => {
  const retirable = page.getByRole("button", { name: "Retirer le filtre Sans gluten" });
  await expect(retirable).not.toHaveAttribute("aria-pressed");
  await retirable.click();
  await expect(retirable).toHaveCount(0);
  await page.getByRole("button", { name: "+ Ajouter" }).click();
  await expect(retirable).toBeVisible();
});

test("la note en étoiles est lue en toutes lettres", async ({ page }) => {
  await expect(page.getByRole("img", { name: "4 étoiles sur 5" })).toBeVisible();
});

test("toutes les cibles tactiles font au moins 44 px de haut", async ({ page }) => {
  const hauteurs = await page
    .locator("main button, main input, main textarea, main a")
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(Math.min(...hauteurs)).toBeGreaterThanOrEqual(44);
});

test("« Vérifiée » dit ce qui a été contrôlé, au clavier aussi", async ({ page }) => {
  const texte = page.getByText("Relue en entier le 5 janvier 2027");
  await expect(texte).toBeHidden();
  await page.locator("summary", { hasText: "Vérifiée" }).focus();
  await page.keyboard.press("Enter");
  await expect(texte).toBeVisible();
  await expect(page.getByRole("link", { name: "Comment on vérifie" })).toHaveAttribute(
    "href",
    "/fr/comment-on-verifie",
  );
});
