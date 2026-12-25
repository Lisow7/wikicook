import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const FICHE = "/fr/recettes/asie-du-sud/dal-tadka";
const alerte = (page: Page) => page.getByRole("region", { name: "Pas pour votre table" });

/** La table telle que l'appareil l'a retenue, posée avant la première page. */
async function poserTable(page: Page, mots: string) {
  await page.addInitScript((m) => localStorage.setItem("wk-table", m), mots);
}

test("régler ma table : la fiche avertit, explique et propose un remplacement", async ({
  page,
}) => {
  const envois: string[] = [];
  page.on("request", (r) => envois.push(`${r.url()} ${r.postData() ?? ""}`));

  await page.goto(FICHE);
  await expect(alerte(page)).toBeHidden();

  await page.goto("/fr/carnet");
  await page.getByRole("link", { name: /^Ma table/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ma table" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Gluten" }).check();
  await page.getByRole("checkbox", { name: "Moutarde" }).check();
  await page.getByRole("radio", { name: "Végan" }).check();

  // Retenu sur l'appareil : toujours là après un rechargement.
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Gluten" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Lait" })).not.toBeChecked();
  await expect(page.getByRole("radio", { name: "Végan" })).toBeChecked();

  await page.goto(FICHE);
  await expect(alerte(page).getByRole("listitem")).toHaveText([/Gluten.*asa-fœtida/, /Pas végan/]);
  await expect(page.getByRole("region", { name: "À vérifier sur l’étiquette" })).toContainText(
    "Moutarde",
  );
  await alerte(page).getByRole("button", { name: "Que faire" }).first().click();
  await expect(page.locator("#explication")).toContainText("1 gousse d’ail");
  await expect(page.locator("#explication")).toBeInViewport();
  await expect(
    page.getByRole("button", { name: /^Gluten.*à éviter pour votre table/ }),
  ).toBeVisible();

  // Données de santé : rien n'est parti, ni dans une adresse ni dans un envoi.
  expect(envois.filter((e) => /gluten|moutarde|vegan/i.test(e))).toEqual([]);
});

test("dans une liste, une recette qui ne va pas descend et porte une étiquette rouge", async ({
  page,
}) => {
  const limite = page.locator("[data-liste-table] > li").first();
  await page.goto("/fr/recettes/europe");
  await expect(limite).toBeHidden();

  await poserTable(page, "gluten");
  await page.goto("/fr/recettes/europe");
  await expect(limite).toBeVisible();
  const lignes = page.locator("[data-liste-table] > li");
  const ordre = await lignes.evaluateAll((l) =>
    l
      .map((x) => ({
        haut: x.getBoundingClientRect().top,
        evite: /gluten/.test(x.dataset.pasPour!),
      }))
      .sort((a, b) => a.haut - b.haut)
      .map((x) => x.evite),
  );
  expect(ordre).toEqual([...ordre].sort());
  expect(new Set(ordre).size).toBe(2);
  // L'étiquette rouge dit aussi pourquoi aux lecteurs d'écran.
  const gluten = page
    .locator("[data-liste-table] > li")
    .filter({ hasText: "Crêpes" })
    .locator('li[data-pas-pour="gluten"]');
  await expect(gluten).toBeVisible();
  await expect(gluten).toContainText("Contient : Gluten, à éviter pour votre table");
  await expect(gluten.getByText("à éviter pour votre table")).toHaveCSS("display", "block");
});

test("le résumé et l'effacement passent par les réglages", async ({ page }) => {
  await page.goto("/fr/ma-table");
  await page.getByRole("checkbox", { name: "Lait" }).check();
  await page.getByRole("button", { name: "Une personne de plus" }).click();
  await page.goto("/fr/reglages");
  await expect(page.getByRole("link", { name: /Ma table/ })).toContainText("5 pers. · évite lait");

  await page.goto("/fr/reglages/donnees");
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Effacer cet appareil" }).click();
  await expect(page.getByRole("status").filter({ hasText: /./ })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("wk-table"))).toBeNull();
  await page.goto(FICHE);
  await expect(alerte(page)).toBeHidden();
});

for (const theme of ["light", "dark"] as const) {
  test(`accessibilité de « ma table » et de l'avertissement (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await poserTable(page, "gluten lait moutarde vegan");
    for (const adresse of ["/fr/ma-table", FICHE, "/fr/recettes/europe", "/fr"]) {
      await page.goto(adresse);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations, adresse).toEqual([]);
    }
  });
}
