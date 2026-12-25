import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Critère du jalon 3 : « cilantro », « asa foetida » et « avec ce que j'ai » trouvent la bonne réponse.

test("« cilantro » trouve la coriandre et dit pourquoi", async ({ page }) => {
  await page.goto("/fr/recherche?q=cilantro");
  await expect(page.getByText("« cilantro » : c’est Coriandre fraîche.")).toBeVisible();
  await page.getByRole("link", { name: /^Coriandre fraîche/ }).click();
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
  await expect(page.getByRole("heading", { name: "Pas encore de « zzzqqq »" })).toBeVisible();
});

test("rien de sûr : on le dit, et on propose de quoi cuisiner", async ({ page }) => {
  await page.goto("/fr/recherche?q=gado%20gado");
  await expect(page.getByRole("heading", { name: /^Pas encore de/ })).toBeVisible();
  const rapides = page.locator("[data-liste-table]").getByRole("link");
  await expect(rapides).toHaveCount(4);
  await expect(page.getByRole("main").getByRole("link", { name: /^Ail/ })).toHaveCount(0);
  // Un pays trouve ses recettes, sans prétendre que c'est un autre nom.
  await page.goto("/fr/recherche?q=japon");
  await expect(page.getByRole("link", { name: /^Oyakodon/ })).toBeVisible();
  await expect(page.getByText(/c’est Dashi/)).toHaveCount(0);
});

test("« sans gluten » mène à « Ma table », sans rien promettre", async ({ page }) => {
  await page.goto("/fr/recherche?q=sans%20gluten");
  await expect(page.getByRole("heading", { name: /éviter.*gluten/ })).toBeVisible();
  await expect(page.getByText(/lisez toujours l’étiquette/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Remplacer la sauce soja" })).toBeVisible();
  await page.getByRole("link", { name: "Régler ma table" }).click();
  await expect(page).toHaveURL(/\/fr\/ma-table$/);
});

test("avec ce que j'ai : sans ingrédient, on dit quoi faire", async ({ page }) => {
  await page.goto("/fr/avec-ce-que-j-ai");
  await page.getByRole("button", { name: "Voir les recettes" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Ajoutez au moins un ingrédient." }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Oignon$/ }).click();
  await page.getByRole("button", { name: "Voir les recettes" }).click();
  await expect(page).toHaveURL(/i=oignon/);
});

test("page introuvable : la recherche et les recettes sont à portée", async ({ page }) => {
  const reponse = await page.goto("/fr/adresse-inconnue");
  expect(reponse?.status()).toBe(404);
  await page.getByRole("searchbox").fill("dal");
  await page.getByRole("button", { name: "Chercher" }).click();
  await expect(page).toHaveURL(/\/fr\/recherche\?q=dal/);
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
  await page.getByRole("button", { name: "Remplacer l’asa-fœtida" }).click();
  const feuille = page.getByRole("dialog");
  await expect(feuille).toContainText("1 gousse d’ail en plus");
  await feuille.getByRole("button", { name: "Fermer" }).click();
  await expect(feuille).toBeHidden();
  await page.getByRole("link", { name: "asa-fœtida" }).click();
  await expect(page).toHaveURL(/\/fr\/lexique\/asa-foetida$/);
});

test("les adresses anglaises marchent", async ({ page }) => {
  await page.goto("/en/search?q=hing");
  await expect(page.getByRole("link", { name: /Asafoetida/ }).first()).toBeVisible();
  await page.goto("/en/glossary/asa-foetida");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Asafoetida");
  // La base ne connaît que « Riz sauté aux œufs » : le titre anglais se trouve quand même.
  await page.goto("/en/search?q=fried%20rice");
  await expect(page.getByRole("link", { name: /Egg fried rice/ })).toBeVisible();
});

test("les recettes se filtrent : une feuille sur téléphone, une colonne sur ordinateur", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  await page.goto("/fr/recherche?q=coriandre");
  const genres = page.getByRole("navigation", { name: "Chercher dans" });
  await expect(genres.getByRole("link", { name: /^Tout/ })).toHaveAttribute("aria-current", "page");
  await genres.getByRole("link", { name: /^Recettes/ }).click();
  await expect(page).toHaveURL(/genre=recette/);

  const filtres = page.getByRole("group", { name: "Filtrer" });
  const bouton = page.getByRole("button", { name: "Filtrer" });
  if (isMobile) {
    await expect(filtres).toBeHidden();
    await bouton.click();
  } else {
    await expect(bouton).toBeHidden();
  }
  // Jamais un choix qui ne mène à rien.
  await expect(filtres.getByRole("link", { name: "Amériques" })).toBeVisible();
  await expect(filtres.getByRole("link", { name: "Europe" })).toHaveCount(0);
  await filtres.getByRole("link", { name: "20 min ou moins" }).click();
  await expect(page).toHaveURL(/temps=20/);
  const rapide = page.locator("[data-liste-table]").getByRole("link", { name: /^Guacamole/ });
  const longue = page.locator("[data-liste-table]").getByRole("link", { name: /^Dal tadka/ });
  await expect(rapide).toBeVisible();
  await expect(longue).toHaveCount(0);
  await page.getByRole("link", { name: "Retirer le filtre 20 min ou moins" }).click();
  await expect(rapide).toBeVisible();
  await expect(longue).toBeVisible();
});

test("les recettes qui ne vont pas à ma table sont séparées, et le réglage est à portée", async ({
  page,
}) => {
  await page.goto("/fr/recherche?q=coriandre&genre=recette");
  const limite = page.locator("[data-liste-table] > li[aria-hidden]");
  await expect(limite).toBeHidden();
  await page.evaluate(() => localStorage.setItem("wk-table", "gluten"));
  await page.reload();
  await expect(limite).toHaveText("Pas pour votre table");
  const haut = async (nom: RegExp) =>
    (await page.locator("[data-liste-table]").getByRole("link", { name: nom }).boundingBox())!.y;
  const y = (await limite.boundingBox())!.y;
  expect(await haut(/^Guacamole/)).toBeLessThan(y);
  expect(await haut(/^Dal tadka/)).toBeGreaterThan(y);
  await page.getByRole("link", { name: /^Ma table : Gluten/ }).click();
  await expect(page).toHaveURL(/\/fr\/ma-table$/);
});

for (const schema of ["light", "dark"] as const) {
  test(`aucun défaut d'accessibilité détectable (${schema})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    for (const adresse of [
      "/fr",
      "/fr/recherche",
      "/fr/recherche?q=cilantro",
      "/fr/recherche?q=coriandre&genre=recette&temps=60",
      "/fr/recherche?q=zzz%20qqq",
      "/fr/recherche?q=sans%20gluten",
      "/fr/adresse-inconnue",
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
  const dal = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: /^Dal/ }) });
  await expect(dal.getByText("Gluten", { exact: true })).toBeVisible();
  await expect(dal.getByText("Lait", { exact: true })).toBeHidden();
  await expect(dal.getByTitle(/gluten$/i)).toHaveCount(1);
  // Le dessin du gluten s'efface devant l'étiquette rouge ; celui du lait reste.
  await expect(dal.getByTitle(/gluten$/i)).toBeHidden();
  await expect(dal.getByTitle(/lait$/i)).toBeVisible();
  await page.goto("/fr/avec-ce-que-j-ai?i=ghee&i=cumin&i=curcuma");
  await expect(dal.getByText("Gluten", { exact: true })).toBeVisible();
});
