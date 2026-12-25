import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { parse } from "yaml";

// La vraie photo en haut d'une recette (planche « Toutes les recettes », version A) : son auteur, sa
// licence, et un crédit qui s'ouvre sans JavaScript.
type Photo = {
  slug: string;
  auteur: string;
  page: string;
  lien_licence: string;
  en_plus?: { en: string };
};
const photos = (parse(readFileSync("content/photos.yaml", "utf8")) ?? []) as Photo[];

test("la photo s'affiche avec son auteur, et le crédit s'ouvre au clavier", async ({ page }) => {
  const photo = photos[0];
  test.skip(!photo, "Aucune photo pour l'instant");
  await page.goto("/fr/recettes");
  await page.locator(`section li > a[href$="/${photo!.slug}"]`).click();
  const image = page.locator("figure img");
  await expect(image).toHaveAttribute("alt", /.{10,}/);
  await expect
    .poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth))
    .toBeGreaterThan(0);

  const credit = page.getByRole("button", { name: new RegExp(`^Photo\\s: ${photo!.auteur}`) });
  await credit.focus();
  await page.keyboard.press("Enter");
  const feuille = page.getByRole("dialog", { name: "Crédit de la photo" });
  await expect(feuille.getByRole("link", { name: "Voir la photo d’origine" })).toHaveAttribute(
    "href",
    photo!.page,
  );
  await expect(feuille.getByRole("link", { name: "Lire la licence" })).toHaveAttribute(
    "href",
    photo!.lien_licence,
  );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  }
  await page.keyboard.press("Escape");
  await expect(feuille).toBeHidden();
  await expect(credit).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("sans photo, la recette garde son dessin", async ({ page }) => {
  await page.goto("/fr/recettes");
  const liens = await page
    .locator("section li > a")
    .evaluateAll((l) => l.map((a) => a.getAttribute("href")!));
  const sans = liens.find((l) => !photos.some((p) => l.endsWith(`/${p.slug}`)));
  test.skip(!sans, "Toutes les recettes ont leur photo");
  await page.goto(sans!);
  await expect(page.locator("[data-nappe] img")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Photo/ })).toHaveCount(0);
});

test("ce que la photo montre en plus de la recette est écrit dessous", async ({ page }) => {
  const photo = photos.find((p) => p.en_plus);
  test.skip(!photo, "Aucune photo dans ce cas");
  await page.goto("/en/recipes");
  await page.locator(`section li > a[href$="/${photo!.slug}"]`).click();
  await expect(page.locator("figcaption")).toContainText(
    `In the photo, on top of the recipe: ${photo!.en_plus!.en}.`,
  );
});
