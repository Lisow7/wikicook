import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// L'accueil (planche « L'accueil passe à table », version A) : le plateau qu'on fait tourner, les
// étiquettes qui ne laissent que leurs recettes, les nappes des régions et ce qu'on a sous la main.

const plateau = (page: Page) => page.getByRole("region", { name: "Le plateau des recettes" });
/** Le plat de devant. */
const devant = (page: Page) => plateau(page).getByRole("heading", { level: 2 });
const nappes = (page: Page) => page.getByRole("region", { name: /Où part-on manger/ });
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
  await expect(page.getByRole("status").first()).toHaveText(
    `${deux.length} recette${deux.length > 1 ? "s" : ""}`,
  );

  // Le plateau n'a plus que ces recettes : un tour complet les montre toutes, et elles seules.
  const vus = new Set<string>();
  for (let i = 0; i < deux.length; i++) {
    const titre = (await devant(page).textContent())!;
    vus.add(titre);
    await plateau(page).getByRole("button", { name: "Plat suivant" }).click();
    if (deux.length > 1) await expect(devant(page)).not.toHaveText(titre);
  }
  expect([...vus].every((titre) => deux.some((r) => r.texte.startsWith(titre)))).toBe(true);
  expect(vus.size).toBe(deux.length);

  // Tout effacer : le clavier repart des étiquettes.
  await page.getByRole("button", { name: "Effacer les choix" }).click();
  await expect(recettes(page)).toBeHidden();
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
  await expect(recettes(page)).toBeHidden();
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
    for (const c of await page
      .getByRole("group", { name: "Pick a recipe" })
      .getByRole("checkbox")
      .all())
      expect((await c.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id} : ${v.help}`)).toEqual([]);

    // Recharger la page garde le choix : on le retire avant de recommencer.
    await page.getByRole("button", { name: "Clear choices" }).press("Enter");
    await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
  }
});

test("le plateau tourne aux boutons, au clavier et au doigt, puis ouvre le plat de devant", async ({
  page,
}) => {
  await page.goto("/fr");
  const premier = (await devant(page).textContent())!;
  await plateau(page).getByRole("button", { name: "Plat suivant" }).click();
  await expect(devant(page)).not.toHaveText(premier);
  const second = (await devant(page).textContent())!;
  await page.keyboard.press("ArrowLeft");
  await expect(devant(page)).toHaveText(premier);

  // Glisser vers la gauche amène le plat de droite.
  const { x, y, width } = (await plateau(page).boundingBox())!;
  await page.mouse.move(x + width / 2 + 80, y + 60);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 90, y + 60, { steps: 8 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(devant(page)).toHaveText(second);

  // Le plat de devant s'ouvre d'un toucher ; au retour, il est toujours devant.
  await expect(plateau(page).locator("[aria-live]")).toHaveText(second);
  await page.mouse.click(x + width / 2, y + 100);
  await expect(page.getByRole("heading", { level: 1, name: second })).toBeVisible();
  await page.goBack();
  await expect(devant(page)).toHaveText(second);
  await plateau(page)
    .getByRole("link", { name: `Voir la recette : ${second}` })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: second })).toBeVisible();
});

test("« Au hasard » ne tombe jamais sur un plat que « ma table » évite", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("wk-table", "vegan gluten"));
  await page.goto("/fr");
  const hasard = plateau(page).getByRole("button", { name: "Au hasard" });
  for (let i = 0; i < 12; i++) {
    const avant = (await devant(page).textContent())!;
    await hasard.click();
    await expect(devant(page)).not.toHaveText(avant);
    await expect(plateau(page).getByText("Pas pour votre table")).toBeHidden();
  }
});

test("chaque recette a son dessin, sinon l'assiette vide", async ({ page, request }) => {
  await page.goto("/fr");
  // Les plats seulement : la cloche de « Surprends-moi » est un dessin vectoriel.
  const images = await page
    .locator('main img[src^="/dessins/"][src$=".webp"]')
    .evaluateAll((l) => [...new Set(l.map((i) => i.getAttribute("src")!))]);
  expect(images.length).toBeGreaterThan(28);
  for (const adresse of [...images, "/dessins/recette-toute-neuve-petit.webp"]) {
    const r = await request.get(adresse);
    expect(`${adresse} ${r.status()} ${r.headers()["content-type"]}`).toBe(
      `${adresse} 200 image/webp`,
    );
  }
});

test("le titre suit l'heure de l'appareil", async ({ page }) => {
  const fin = () =>
    page
      .getByRole("heading", { level: 1 })
      .locator("span")
      .evaluate((s) => getComputedStyle(s, "::after").content.replace(/ attr.*/, ""));
  for (const [heure, attendu] of [
    ["12:15", /ce midi/],
    ["20:00", /ce soir/],
    ["09:00", /^none$/],
  ] as const) {
    await page.clock.setFixedTime(new Date(`2027-01-10T${heure}:00`));
    await page.goto("/fr");
    expect(await fin()).toMatch(attendu);
  }
});

test("sous la main : les recettes qui ont tout ça, puis « Avec ce que j'ai » déjà rempli", async ({
  page,
}) => {
  await page.goto("/fr");
  const main = page.getByRole("region", { name: /Qu’avez-vous sous la main/ });
  await main.getByRole("checkbox", { name: "Œuf" }).check();
  await main.getByRole("checkbox", { name: "Oignon" }).check();
  await expect(main.getByRole("status")).toHaveText(/^\d+ recettes?avec œuf, oignon$/);
  for (const aliment of await main.getByRole("checkbox").all()) await aliment.check();
  await expect(main.getByRole("status")).toContainText("Rien avec tout ça");
  await main.getByRole("button", { name: "Voir les recettes" }).click();
  await expect(page).toHaveURL(/avec-ce-que-j-ai\?i=oeuf&i=tomate&(i=[a-z-]+&?){6}$/);
  await expect(page.getByRole("heading", { name: /^\d+ recettes?/ })).toBeVisible();
});

test("les nappes mènent aux régions, et le mot du jour au lexique", async ({ page }) => {
  await page.goto("/fr");
  await expect(nappes(page).getByRole("link")).toHaveCount(8);
  await page
    .getByRole("region", { name: "Le mot du jour" })
    .getByRole("heading")
    .getByRole("link")
    .click();
  await expect(page).toHaveURL(/\/fr\/lexique\/[a-z-]+$/);
  await page.goBack();
  await nappes(page)
    .getByRole("link", { name: /^Méditerranée/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Méditerranée" })).toBeVisible();
});
