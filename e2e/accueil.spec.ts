import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Les étiquettes de l'accueil (planche validée le 23/12/2026) : elles remplacent les régions par
// les recettes qui leur vont, sur place et à toutes les largeurs.

const choix = (page: Page, nom: RegExp) => page.getByRole("checkbox", { name: nom });
const recettes = (page: Page) => page.getByRole("region", { name: "Les recettes" });
/** Les recettes visibles, dans l'ordre où l'œil les lit. */
const lues = (page: Page) =>
  recettes(page)
    .locator("li[data-choix]:visible")
    .evaluateAll((l) =>
      l
        .map((li) => {
          const { top, left } = li.getBoundingClientRect();
          return { top: Math.round(top), left, choix: li.dataset.choix!, texte: li.textContent! };
        })
        .sort((a, b) => a.top - b.top || a.left - b.left),
    );
const minutes = (texte: string) => Number(/(\d+)\s*min/.exec(texte)![1]);

test("une étiquette montre ses recettes, les plus rapides d'abord, et deux s'additionnent", async ({
  page,
}) => {
  await page.goto("/fr");
  const annonce = await choix(page, /^30 min max/).evaluate((c) => c.closest("label")!.textContent);
  const attendu = Number(/\((\d+) recettes\)/.exec(annonce!)![1]);

  await choix(page, /^30 min max/).check();
  await expect(page.getByRole("heading", { name: `${attendu} recettes` })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Par région/ })).toBeHidden();
  const rapides = await lues(page);
  expect(rapides).toHaveLength(attendu);
  const durees = rapides.map((r) => minutes(r.texte));
  expect(Math.max(...durees)).toBeLessThanOrEqual(30);
  expect(durees).toEqual([...durees].sort((a, b) => a - b));

  await choix(page, /^Végan/).check();
  const deux = await lues(page);
  expect(deux.length).toBeGreaterThan(0);
  expect(deux.length).toBeLessThan(attendu);
  for (const r of deux) expect(r.choix).toMatch(/rapide.*vegan/);
  await expect(page.getByRole("status")).toHaveText(
    `${deux.length} recette${deux.length > 1 ? "s" : ""}`,
  );

  // Retour aux régions : le clavier repart des étiquettes.
  await page.getByRole("button", { name: "Voir les régions" }).click();
  await expect(page.getByRole("heading", { name: /Par région/ })).toBeVisible();
  await expect(choix(page, /^30 min max/)).toBeFocused();
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
});

test("en revenant d'une recette, le choix est gardé ; il ne part jamais au serveur", async ({
  page,
}) => {
  const envois: string[] = [];
  page.on("request", (r) => envois.push(`${r.url()} ${r.postData() ?? ""}`));
  await page.goto("/fr");
  await choix(page, /^Végan/).check();
  await recettes(page)
    .getByRole("link", { name: /^Houmous/ })
    .click();
  await expect(page).toHaveURL(/\/fr\/recettes\/moyen-orient\/houmous$/);
  await expect(page.getByRole("heading", { level: 1, name: "Houmous" })).toBeVisible();

  await page.goBack();
  await expect(choix(page, /^Végan/)).toBeChecked();
  await expect(recettes(page).getByRole("link", { name: /^Houmous/ })).toBeVisible();
  await expect(recettes(page).getByRole("link", { name: /^Oyakodon/ })).toBeHidden();
  expect(envois.filter((e) => /vegan/i.test(e))).toEqual([]);

  // « Accueil » ramène à l'accueil de départ, même quand on y est déjà.
  await page
    .getByRole("link", { name: /^(Accueil|WikiCook, accueil)$/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: /Par région/ })).toBeVisible();
  await expect(choix(page, /^Végan/)).not.toBeChecked();
});

test("« Ma table » : les recettes à éviter descendent et disent pourquoi", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-table", "gluten"));
  await page.goto("/fr");
  await choix(page, /^30 min max/).check();
  const rapides = await recettes(page)
    .locator("li[data-choix]:visible")
    .evaluateAll((l) =>
      l
        .map((li) => ({
          haut: li.getBoundingClientRect().top,
          gauche: li.getBoundingClientRect().left,
          evite: li.dataset.pasPour!.split(" ").includes("gluten"),
        }))
        .sort((a, b) => a.haut - b.haut || a.gauche - b.gauche)
        .map((li) => li.evite),
    );
  expect(rapides).toContain(true);
  expect(rapides).toEqual([...rapides].sort());
  await expect(
    recettes(page).getByRole("link", { name: /^Nasi goreng.*Pas pour votre table.*Gluten/ }),
  ).toBeVisible();
});

test("au clavier et sans défaut d'accessibilité, en clair et en sombre", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/en");
    await page.getByRole("checkbox", { name: /^30 min or less/ }).focus();
    await page.keyboard.press("Space");
    await expect(page.getByRole("heading", { name: /^\d+ recipes$/ })).toBeVisible();
    for (const c of await page.getByRole("checkbox").all())
      expect((await c.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id} : ${v.help}`)).toEqual([]);

    // Recharger la page garde le choix : on le retire avant de recommencer.
    await page.getByRole("button", { name: "See the regions" }).press("Enter");
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
  }
});
