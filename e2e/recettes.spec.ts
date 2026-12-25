import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// « Toutes les recettes » (planche du même nom, version A, validée le 25/12/2026) : une carte de
// restaurant, avec un type de plat, des filtres qui s'additionnent et un tri.

const bouton = (page: Page, nom: RegExp) => page.getByRole("button", { name: nom });
/** Les lignes visibles, dans l'ordre de la page. */
const lignes = (page: Page) => page.locator("section li > a:visible");
const minutes = (texte: string) => {
  const [, h = "0", m = "0"] = /(?:(\d+) h ?)?(?:(\d+)(?: min)?)?$/.exec(texte)!;
  return Number(h) * 60 + Number(m);
};

test.describe("téléphone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("filtrer, retirer un filtre, et revenir d'une recette sans rien perdre", async ({
    page,
  }) => {
    const envois: string[] = [];
    page.on("request", (r) => envois.push(`${r.url()} ${r.postData() ?? ""}`));
    await page.goto("/fr/recettes");
    const total = await lignes(page).count();
    expect(total).toBeGreaterThanOrEqual(20);
    await expect(page.getByRole("heading", { level: 2, name: /^Entrées/ })).toBeVisible();
    // Le dessin reste une vignette : une ligne par plat, comme sur une carte.
    expect((await lignes(page).first().locator("img").boundingBox())?.width).toBe(64);

    await bouton(page, /^Filtrer/).click();
    await bouton(page, /^Végan \(/).click();
    const voir = bouton(page, /^Voir \d+ recettes$/);
    const n = Number(/\d+/.exec((await voir.textContent())!)![0]);
    expect(n).toBeLessThan(total);
    await voir.click();
    await expect(voir).toBeHidden();
    await expect(lignes(page)).toHaveCount(n);
    await expect(page.getByRole("status")).toHaveText(`${n} recettes`);

    await page.getByRole("link", { name: /^Houmous/ }).click();
    await expect(page).toHaveURL(/\/fr\/recettes\/moyen-orient\/houmous$/);
    await page.goBack();
    await expect(lignes(page)).toHaveCount(n);
    // Un régime en dit long : il ne part jamais au serveur.
    expect(envois.filter((e) => /vegan/i.test(e))).toEqual([]);

    await bouton(page, /^Enlever le filtre Végan$/).click();
    await expect(lignes(page)).toHaveCount(total);
    await expect(bouton(page, /^Filtrer$/)).toBeFocused();
  });

  test("la feuille des filtres se ferme avec Échap et rend le focus", async ({ page }) => {
    await page.goto("/fr/recettes");
    await bouton(page, /^Filtrer/).press("Enter");
    await expect(page.getByRole("group", { name: "Filtrer" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("group", { name: "Filtrer" })).toBeHidden();
    await expect(bouton(page, /^Filtrer/)).toBeFocused();
  });

  test("on y arrive depuis « Chercher », et rien ne déborde", async ({ page }) => {
    await page.goto("/fr/recherche");
    await page.getByRole("link", { name: /^Toutes les recettes/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Toutes les recettes");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});

test.describe("ordinateur", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("un type de plat, un filtre et un tri s'additionnent", async ({ page }) => {
    await page.goto("/fr");
    await page.getByRole("link", { name: "Recettes", exact: true }).click();
    await bouton(page, /^Plats/).click();
    await expect(page.getByRole("heading", { level: 2, name: /^Entrées/ })).toHaveCount(0);
    await bouton(page, /^1 h max/).click();

    const durees = async () =>
      (await lignes(page).locator("b + span").allTextContents()).map(minutes);
    const rapides = await durees();
    expect(Math.max(...rapides)).toBeLessThanOrEqual(60);
    expect(rapides).toEqual([...rapides].sort((a, b) => a - b));

    await page.getByLabel("Trier").selectOption({ label: "De A à Z" });
    const titres = await lignes(page).locator("b").allTextContents();
    expect(titres).toHaveLength(rapides.length);
    expect(titres).toEqual([...titres].sort((a, b) => a.localeCompare(b, "fr")));

    // Aucun choix ne mène à une carte vide.
    for (const b of await page.getByRole("button", { name: /\(aucune recette\)/ }).all())
      await expect(b).toBeDisabled();

    await bouton(page, /^Effacer$/).click();
    await expect(bouton(page, /^1 h max/)).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("heading", { name: "Filtrer" })).toBeFocused();
  });

  test("« Ma table » : les recettes à éviter descendent dans leur partie", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("wk-table", "gluten"));
    await page.goto("/fr/recettes");
    const plats = page.getByRole("region", { name: /^Plats/ });
    const evites = await plats.locator("li:has(a)").evaluateAll((l) =>
      l
        .map((li) => {
          const { top, left } = li.getBoundingClientRect();
          return { top, left, evite: li.dataset.pasPour!.split(" ").includes("gluten") };
        })
        .sort((a, b) => a.top - b.top || a.left - b.left)
        .map((li) => li.evite),
    );
    expect(evites).toContain(true);
    expect(evites).toEqual([...evites].sort());
  });
});

test("sans défaut d'accessibilité, en clair et en sombre", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/en/recipes");
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id} : ${v.help}`)).toEqual([]);
    for (const b of await page.locator("main button:visible").all())
      expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
  }
});
