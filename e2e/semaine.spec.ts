import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const soirs = (page: Page) => page.getByRole("main").getByRole("listitem").getByRole("button");
const soir = (page: Page, jour: string) =>
  page.getByRole("main").getByRole("button", { name: new RegExp(`^${jour}`) });
const plats = (page: Page) => soirs(page).locator("b").allTextContents();
const feuille = (page: Page) => page.getByRole("dialog");

async function remplir(page: Page) {
  await page.goto("/fr/ma-semaine");
  await page.getByRole("button", { name: "Remplir pour moi" }).click();
  await expect(soir(page, "Dimanche").locator("b")).not.toHaveText("Libre");
}

test("du carnet à une semaine remplie, encore là le lendemain", async ({ page }) => {
  await page.goto("/fr/carnet");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Ma semaine/ })
    .click();
  await expect(page.getByText("Rien de prévu")).toBeVisible();
  await page.getByRole("button", { name: "Remplir pour moi" }).click();
  await expect(soirs(page)).toHaveCount(7);
  await expect(soirs(page).getByText("Les restes, à réchauffer")).toHaveCount(1);
  await expect(soirs(page).getByText("ce soir")).toHaveCount(1);
  const semaine = await plats(page);

  await page.reload();
  await expect(soir(page, "Lundi").locator("b")).toHaveText(semaine[0]!);
  expect(await plats(page)).toEqual(semaine);
});

test("changer un soir : un autre plat, ses restes deux jours après, ou rien", async ({ page }) => {
  await page.goto("/fr/ma-semaine");
  await page.getByRole("button", { name: "Choisir moi-même" }).click();
  await expect(soirs(page).getByText("Libre", { exact: true })).toHaveCount(7);

  // Un plat qui se garde : ses restes sont proposés le lendemain, et plus une fois retiré.
  const idees = feuille(page).locator("[aria-live] button");
  await soir(page, "Lundi").click();
  await expect(feuille(page).getByRole("heading", { name: "Lundi" })).toBeVisible();
  const premieres = await idees.allTextContents();
  expect(premieres).toHaveLength(3);
  await feuille(page).getByRole("button", { name: "D’autres idées" }).click();
  await expect.poll(() => idees.allTextContents()).not.toEqual(premieres);

  const restes = feuille(page).getByRole("button", { name: /Les restes de lundi/ });
  let titre = "";
  await expect(async () => {
    if (!(await feuille(page).isVisible())) await soir(page, "Lundi").click();
    titre = (await idees.first().locator("b").textContent())!;
    await idees.first().click();
    await expect(soir(page, "Lundi").locator("b")).toHaveText(titre);
    await soir(page, "Mardi").click();
    const garde = await restes.isVisible();
    if (!garde) await feuille(page).getByRole("button", { name: "Fermer" }).click();
    expect(garde).toBe(true);
  }).toPass({ intervals: [0], timeout: 20_000 });

  await restes.click();
  await expect(soir(page, "Mardi")).toContainText(`${titre}Les restes, à réchauffer`);
  await expect(soir(page, "Lundi")).toContainText("pour 2 soirs");

  await soir(page, "Lundi").click();
  await expect(feuille(page).getByRole("link", { name: titre })).toBeVisible();
  await feuille(page).getByRole("button", { name: "On ne cuisine pas" }).click();
  await expect(soirs(page).getByText("Libre", { exact: true })).toHaveCount(7);
});

test("« Une autre semaine », et retour à la première", async ({ page }) => {
  await remplir(page);
  const premiere = await plats(page);
  await page.getByRole("button", { name: "Une autre semaine" }).click();
  await expect(page.getByRole("status")).toContainText("Voilà une autre semaine.");
  expect(await plats(page)).not.toEqual(premiere);
  await page.getByRole("button", { name: "Annuler" }).click();
  expect(await plats(page)).toEqual(premiere);
});

test("les courses de toute la semaine, sans celles de la semaine d'avant", async ({ page }) => {
  await remplir(page);
  const cuisines = async () =>
    (
      await soirs(page)
        .filter({ hasNotText: "Les restes, à réchauffer" })
        .locator("b")
        .allTextContents()
    ).sort();
  const recettes = page.getByRole("button", { name: /^Retirer .+ des courses$/ });
  const enListe = async () =>
    (await recettes.evaluateAll((l) => l.map((b) => b.getAttribute("aria-label") ?? "")))
      .map((n) => n.replace(/^Retirer (.+) des courses$/, "$1"))
      .sort();

  for (let i = 0; i < 2; i++) {
    const menu = await cuisines();
    expect(menu).toHaveLength(6);
    await page.getByRole("button", { name: "Faire les courses" }).click();
    await expect(page).toHaveURL(/\/fr\/carnet\?onglet=courses$/);
    await expect(recettes).toHaveCount(6);
    expect(await enListe()).toEqual(menu);
    await page.goto("/fr/ma-semaine");
    await page.getByRole("button", { name: "Une autre semaine" }).click();
    await expect(page.getByRole("status")).toContainText("Voilà");
  }
});

test("sans réseau, les courses le disent et la semaine reste", async ({ page }) => {
  await remplir(page);
  await page.route("**/courses.json", (r) => r.abort());
  await page.getByRole("button", { name: "Faire les courses" }).click();
  await expect(page.getByRole("status")).toContainText("Pas de réseau");
  await expect(page.getByRole("button", { name: "Faire les courses" })).toBeEnabled();
});

test("« Ma table » écarte ses plats, et prévient pour ceux déjà choisis", async ({ page }) => {
  await remplir(page);
  const evites = soirs(page).filter({ has: page.locator('[data-pas-pour~="vegan"]') });
  await expect(evites.first()).toBeVisible();
  const combien = await evites.count();
  await page.evaluate(() => localStorage.setItem("wk-table", "vegan"));
  await page.reload();
  await expect(soirs(page).getByText("Pas pour votre table").filter({ visible: true })).toHaveCount(
    combien,
  );

  await page.getByRole("button", { name: "Une autre semaine" }).click();
  await expect(evites).toHaveCount(0);
  await expect(page).toHaveURL(/\/fr\/ma-semaine$/);
});

test("aucun défaut d'accessibilité : vide, remplie, feuille ouverte, clair et sombre", async ({
  page,
}) => {
  const controler = async (etat: string) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      // Un lien change de couleur en douceur : on mesure la couleur d'arrivée.
      await page.evaluate(() => Promise.all(document.getAnimations().map((x) => x.finished)));
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${etat}/${colorScheme} ${v.id} ${v.nodes[0]?.html}`)).toEqual(
        [],
      );
    }
  };
  await page.goto("/fr/ma-semaine");
  await expect(page.getByText("Rien de prévu")).toBeVisible();
  await controler("vide");
  await page.getByRole("button", { name: "Remplir pour moi" }).click();
  await controler("remplie");
  await soir(page, "Mercredi").click();
  await expect(feuille(page)).toBeVisible();
  await controler("feuille");
  await page.keyboard.press("Escape");
  await expect(feuille(page)).toBeHidden();
  await expect(soir(page, "Mercredi")).toBeFocused();
});

test("en anglais", async ({ page }) => {
  await page.goto("/en/my-week");
  await page.getByRole("button", { name: "Fill it for me" }).click();
  await expect(page.getByRole("button", { name: /^Sunday/ }).locator("b")).not.toHaveText("Free");
});
