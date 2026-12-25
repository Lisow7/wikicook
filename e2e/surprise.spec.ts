import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const cloche = (page: Page) => page.getByRole("button", { name: "Soulever la cloche" });
const recette = (page: Page) => page.getByRole("link", { name: /^Voir la recette/ });
const nom = (page: Page) => page.getByRole("status").getByRole("heading");

/** Un plat est sous la cloche dès que son dessin est dans la page. */
async function soulever(page: Page) {
  await expect(page.locator('main img[src^="/dessins/"][src$=".webp"]').first()).toBeAttached();
  await cloche(page).click();
  await expect(recette(page)).toBeVisible();
}

test("de l'accueil à la recette, et retour sur la cloche levée", async ({ page }) => {
  await page.goto("/fr");
  await page.getByRole("link", { name: /Surprends-moi/ }).click();
  await expect(page).toHaveURL(/\/fr\/surprends-moi$/);
  await expect(nom(page)).toHaveText("Qu’y a-t-il dessous ?");
  await soulever(page);
  await expect(recette(page)).toBeFocused();
  const plat = (await nom(page).textContent())!;

  await recette(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(plat);
  await page.goBack();
  await expect(nom(page)).toHaveText(plat);
});

test("« Autre chose » donne un autre plat, le premier reste à portée", async ({ page }) => {
  await page.goto("/fr/surprends-moi");
  await soulever(page);
  const premier = (await nom(page).textContent())!;
  const autre = page.getByRole("button", { name: "Autre chose" });
  await autre.click();
  const revoir = page.getByRole("button", { name: `Revoir ${premier}` });
  await expect(revoir).toBeVisible();
  await expect(nom(page)).not.toHaveText(/dessous/);
  await expect(nom(page)).not.toHaveText(premier);
  await expect(autre).toBeFocused();

  await revoir.click();
  await expect(nom(page)).toHaveText(premier);
});

test("une envie ne donne que ses plats, et l'adresse n'en dit rien", async ({ page }) => {
  await page.goto("/fr/surprends-moi");
  await page.getByRole("button", { name: "Vite" }).click();
  await expect(page.getByRole("button", { name: "Vite" })).toHaveAttribute("aria-pressed", "true");
  await soulever(page);
  for (let i = 0; i < 3; i++) {
    await expect(page.getByRole("status")).toContainText(/À table dans|Rien à cuire/);
    const vu = (await nom(page).textContent())!;
    await page.getByRole("button", { name: "Autre chose" }).click();
    await expect(nom(page)).not.toHaveText(new RegExp(`dessous|^${vu}$`));
  }
  await expect(page).toHaveURL(/\/fr\/surprends-moi$/);
});

test("« Ma table » écarte ses plats avant le tirage", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-table", "vegan gluten sesame"));
  await page.goto("/fr/surprends-moi");
  await page.getByRole("button", { name: "Vite" }).click();
  await soulever(page);
  // Seule recette vite faite sans rien de tout ça : pas d'« Autre chose » à proposer.
  await expect(nom(page)).toHaveText("Guacamole");
  await expect(page.getByRole("button", { name: "Autre chose" })).toBeHidden();
});

test("rien sous la cloche : on enlève l'envie, ou on revoit sa table", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-table", "vegan"));
  // La même page, où les plats mijotés ont tous de la viande.
  await page.route("**/fr/surprends-moi", async (route) => {
    const reponse = await route.fetch();
    const corps = (await reponse.text()).replace(
      /(\\"envies\\":\[[^\]]*mijote[^\]]*\],\\"pasPour\\":\\")/g,
      "$1vegan ",
    );
    await route.fulfill({ response: reponse, body: corps });
  });
  await page.goto("/fr/surprends-moi");
  await page.getByRole("button", { name: "Mijoté" }).click();
  await expect(nom(page)).toHaveText("Rien sous la cloche");
  await expect(page.getByRole("link", { name: "Voir ma table" })).toBeVisible();
  await page.getByRole("button", { name: "Enlever « Mijoté »" }).click();
  await soulever(page);
});

test("aucun défaut d'accessibilité, cloche posée puis levée, en clair et en sombre", async ({
  page,
}) => {
  await page.goto("/fr/surprends-moi");
  const controler = async () => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
    }
  };
  await controler();
  await soulever(page);
  await page.waitForTimeout(100);
  await controler();
});

test("en anglais", async ({ page }) => {
  await page.goto("/en/surprise-me");
  await page.getByRole("button", { name: "Lift the cloche" }).click();
  await expect(page.getByRole("link", { name: /^See the recipe/ })).toBeVisible();
});
