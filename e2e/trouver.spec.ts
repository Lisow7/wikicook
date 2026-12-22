import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Critère du jalon 3 : « cilantro », « asa foetida » et « avec ce que j'ai » trouvent la bonne réponse.

test("« cilantro » trouve la coriandre et dit pourquoi", async ({ page }) => {
  await page.goto("/fr/recherche?q=cilantro");
  await expect(page.getByText("« cilantro » : c’est Coriandre fraîche.")).toBeVisible();
  await page.getByRole("link", { name: /^Ingrédient Coriandre fraîche/ }).click();
  await expect(page).toHaveURL(/\/fr\/lexique\/coriandre$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Coriandre fraîche");
});

test("les suggestions arrivent pendant la frappe", async ({ page }) => {
  await page.goto("/fr/recherche");
  await page.getByRole("searchbox").fill("asa foe");
  const suggestion = page.getByRole("link", { name: /Asa-fœtida/ }).first();
  await expect(suggestion).toBeVisible();
  await suggestion.click();
  await expect(page).toHaveURL(/\/fr\/lexique\/asa-foetida/);
});

test("une faute de frappe trouve quand même, et rien dit quoi faire", async ({ page }) => {
  await page.goto("/fr/recherche?q=corriandre");
  await expect(page.getByRole("link", { name: /Coriandre fraîche/ }).first()).toBeVisible();
  await page.goto("/fr/recherche?q=zzzqqq");
  await expect(page.getByRole("heading", { name: "Rien pour « zzzqqq »" })).toBeVisible();
});

test("avec ce que j'ai : le dal tadka à 9 sur 14, remplacements compris", async ({ page }) => {
  const i = ["lentilles-corail", "oignon", "tomate", "ail", "cumin", "curcuma", "gingembre"];
  await page.goto(`/fr/avec-ce-que-j-ai?${i.map((s) => `i=${s}`).join("&")}`);
  await expect(page.getByText("9 sur 14 · 64 %")).toBeVisible();
  const dal = page.getByRole("link", { name: /^Dal tadka/ });
  await expect(dal.getByText(/Remplacés/)).toContainText("Toor dal");
  // Sans le placard de base, le sel et l'eau comptent (et manquent) : le score baisse.
  await page.getByRole("checkbox", { name: /placard de base/ }).uncheck();
  await page.getByRole("button", { name: "Voir les recettes" }).click();
  await expect(page.getByText("8 sur 16 · 50 %")).toBeVisible();
});

test("la fiche relie ses ingrédients au lexique et propose de les remplacer", async ({ page }) => {
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Remplacer Asa-fœtida" }).click();
  const feuille = page.getByRole("dialog");
  await expect(feuille).toContainText("1 gousse d’ail en plus");
  await feuille.getByRole("button", { name: "Fermer" }).click();
  await expect(feuille).toBeHidden();
  await page.getByRole("link", { name: "asa-fœtida" }).click();
  await expect(page).toHaveURL(/\/fr\/lexique\/asa-foetida$/);
});

test("les adresses anglaises marchent", async ({ page }) => {
  await page.goto("/en/search?q=hing");
  await expect(page.getByRole("link", { name: /Asa-fœtida/ }).first()).toBeVisible();
  await page.goto("/en/glossary/asa-foetida");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

for (const schema of ["light", "dark"] as const) {
  test(`aucun défaut d'accessibilité détectable (${schema})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    for (const adresse of [
      "/fr",
      "/fr/recherche",
      "/fr/recherche?q=cilantro",
      "/fr/avec-ce-que-j-ai?i=oignon&i=ail",
      "/fr/lexique",
      "/fr/lexique/herbes-et-epices",
      "/fr/lexique/asa-foetida",
      "/fr/recettes/asie-du-sud",
    ]) {
      await page.goto(adresse);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations, adresse).toEqual([]);
    }
  });
}

test("ma table : une recette trouvée qui ne va pas porte une étiquette rouge", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-table", "gluten"));
  await page.goto("/fr/recherche?q=dal%20tadka&genre=recette");
  const dal = page.getByRole("listitem").filter({ hasText: "Dal tadka" });
  await expect(dal.getByText("Gluten", { exact: true })).toBeVisible();
  await expect(dal.getByText("Lait", { exact: true })).toBeHidden();
  await page.goto("/fr/avec-ce-que-j-ai?i=ghee&i=cumin&i=curcuma");
  await expect(dal.getByText("Gluten", { exact: true })).toBeVisible();
});
