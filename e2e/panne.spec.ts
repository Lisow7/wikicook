import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Les pages de panne (planche « Garder la main ») : une vraie erreur d'affichage, provoquée par une
// réponse impossible du serveur ou par l'appareil.

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("une page qui casse le dit, et propose de continuer", async ({ page }) => {
  let casse = true;
  await page.route(/\/api\/participation/, (r) =>
    r.fulfill({ json: { code: null, compte: true, signalements: casse ? null : [] } }),
  );
  await page.goto("/fr/participation");
  await expect(page.getByRole("heading", { name: "Quelque chose a brûlé." })).toBeFocused();
  await expect(page.getByRole("link", { name: "Accueil" })).toHaveAttribute("href", "/fr");
  await sansViolation(page, "panne");
  casse = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByRole("heading", { name: "Ma participation" })).toBeVisible();
});

test("la panne garde la langue, le thème et la taille du texte", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("wk-theme", "sombre");
    localStorage.setItem("wk-texte", "grande");
  });
  await page.route(/\/api\/participation/, (r) =>
    r.fulfill({ json: { code: null, compte: true, signalements: null } }),
  );
  await page.goto("/en/my-activity");
  await expect(page.getByRole("heading", { name: "Something burned." })).toBeFocused();
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "en");
  await expect(html).toHaveAttribute("data-theme", "sombre");
  await expect(html).toHaveAttribute("data-texte", "grande");
});

test("sans réseau : une page claire, qui mène au carnet", async ({ page }) => {
  await page.goto("/fr/hors-ligne");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pas de réseau.");
  await expect(page.getByRole("link", { name: "Ouvrir mon carnet" })).toHaveAttribute(
    "href",
    "/fr/carnet",
  );
  await sansViolation(page, "hors ligne");
});
