import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Critère du jalon 4 (sans compte) : favoris et courses gardés sur l'appareil, export et effacement.

const DAL = "/fr/recettes/asie-du-sud/dal-tadka";
const CUISINER = "/fr/cuisiner/asie-du-sud/dal-tadka";

const garder = (page: Page) => page.getByRole("button", { name: /^(Garder|Gardée)$/ });

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("garder une recette, la retrouver dans le carnet, même après rechargement", async ({
  page,
}) => {
  await page.goto(DAL);
  await expect(page.locator("html")).not.toHaveAttribute("data-carnet-nouveau");
  await garder(page).click();
  await expect(page.getByText("Gardée dans votre carnet.")).toBeVisible();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-carnet-nouveau", "");

  await page.getByRole("link", { name: "Mon carnet" }).click();
  await expect(page).toHaveURL("/fr/carnet");
  await expect(page.getByRole("tab", { name: /Favoris/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
  await expect(page.getByText("Gardé sur ce téléphone seulement.")).toBeVisible();
  // La pastille s'efface une fois le carnet ouvert.
  await expect(page.locator("html")).not.toHaveAttribute("data-carnet-nouveau");

  await page.reload();
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
  await sansViolation(page, "favoris");

  // Retirer, puis annuler.
  await page.getByRole("button", { name: "Retirer « Dal tadka » des favoris" }).click();
  await expect(page.getByText("Pas encore de favori")).toBeVisible();
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
});

test("« Gardée » ouvre la feuille : ranger dans une collection ou retirer", async ({ page }) => {
  await page.goto(DAL);
  await garder(page).click();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "true");
  await garder(page).click();
  const feuille = page.getByRole("dialog", { name: "Ranger « Dal tadka »" });
  await expect(feuille).toBeVisible();
  await feuille.getByLabel("Nouvelle collection").fill("Semaine");
  await feuille.getByRole("button", { name: "Créer" }).click();
  await expect(feuille.getByRole("checkbox", { name: /Semaine/ })).toBeChecked();
  await feuille.getByRole("button", { name: "Terminé" }).click();
  await expect(feuille).toBeHidden();

  await page.goto("/fr/carnet?onglet=collections");
  await page.getByRole("button", { name: "Ouvrir la collection Semaine" }).click();
  await expect(page.getByRole("heading", { name: "Semaine" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
  await sansViolation(page, "collection");

  await page.goto(DAL);
  await garder(page).click();
  await page.getByRole("button", { name: "Retirer des favoris" }).click();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "false");
});

test("aux courses pour 6 : rangées par rayon, doses additionnées, placard à part", async ({
  page,
  isMobile,
}) => {
  await page.goto(DAL);
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  await plus.click();
  await plus.click();
  // Sur téléphone, « Aux courses » est rangé dans « Plus » (planche F16, B4).
  if (isMobile) {
    await page.getByRole("button", { name: "Plus d’actions" }).click();
    await page.getByRole("button", { name: /Ajouter aux courses pour 6 personnes/ }).click();
  } else await page.getByRole("button", { name: "Aux courses" }).click();
  await expect(page.getByText("Ingrédients ajoutés aux courses, pour 6 personnes.")).toBeVisible();
  await page.getByRole("link", { name: "Voir" }).click();

  await expect(page.getByRole("tab", { name: /Courses/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Dal tadka · 6")).toBeVisible();
  const epicerie = page.getByRole("region", { name: "Épicerie" });
  await expect(epicerie.getByText("toor dal")).toBeVisible();
  await expect(epicerie.getByText("300 g")).toBeVisible();
  // Ghee du masala (1 c. à soupe) et du tadka (2) : une seule ligne, pour 6 personnes.
  await expect(epicerie.getByText("4 ½ c. à soupe")).toBeVisible();
  // Sel et eau : placard de base.
  const placard = page.getByRole("region", { name: "Déjà dans mon placard" });
  await expect(placard.getByRole("button", { name: "Remettre sel à acheter" })).toBeVisible();

  await page.getByRole("checkbox", { name: /toor dal/ }).check();
  // L'écriture dans IndexedDB est asynchrone : un rechargement trop rapide peut la devancer.
  await expect(async () => {
    await page.reload();
    await expect(page.getByRole("checkbox", { name: /toor dal/ })).toBeChecked({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  await sansViolation(page, "courses");

  await page.getByRole("button", { name: "Retirer Dal tadka des courses" }).click();
  await expect(page.getByText("Rien à acheter")).toBeVisible();
});

test("finir une recette en mode cuisine l'inscrit dans « déjà cuisiné »", async ({ page }) => {
  await page.goto(CUISINER);
  for (let i = 0; i < 13; i++)
    await page.getByRole("button", { name: /Suivante|C’est parti|Terminer/ }).click();
  await expect(page.getByRole("heading", { name: "C’est prêt." })).toBeVisible();
  await page.goto("/fr/carnet?onglet=cuisine");
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
  await expect(page.getByText("1 fois")).toBeVisible();
});

test("thème sombre et grand texte : choisis dans les réglages, gardés sans éclair", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/fr/reglages");
  await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
  await page.getByRole("radio", { name: "Sombre" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sombre");
  await page.getByRole("radio", { name: "Grande", exact: true }).check();
  await expect(page.locator("html")).toHaveAttribute("data-texte", "grande");
  await sansViolation(page, "réglages");

  // Le script du <head> pose le thème avant l'affichage : il est là dès la réponse rendue.
  await page.goto(DAL, { waitUntil: "commit" });
  await page.waitForSelector("html[data-theme='sombre']", { state: "attached" });
  const fond = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fond).toBe("rgb(19, 21, 24)");

  await page.goto("/fr/reglages");
  await page.getByRole("radio", { name: "Auto" }).check();
  await page.getByRole("radio", { name: "Normale" }).check();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await expect(page.locator("html")).not.toHaveAttribute("data-texte");
});

test("mes données : le fichier contient le carnet, puis le téléphone est effacé", async ({
  page,
}) => {
  await page.goto(DAL);
  await garder(page).click();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "true");

  await page.goto("/fr/reglages/donnees");
  await sansViolation(page, "mes données");
  const [telechargement] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Télécharger le fichier" }).click(),
  ]);
  const chemin = await telechargement.path();
  const { readFile } = await import("node:fs/promises");
  const donnees = JSON.parse(await readFile(chemin, "utf8")) as {
    appareil: { carnet: Record<string, unknown> };
  };
  expect(Object.keys(donnees.appareil.carnet)).toContain("favori:asie-du-sud/dal-tadka");

  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Effacer ce téléphone" }).click();
  await expect(
    page.getByText("C’est fait : plus rien n’est gardé sur ce téléphone."),
  ).toBeVisible();
  await page.goto("/fr/carnet");
  await expect(page.getByText("Pas encore de favori")).toBeVisible();
});

test("en anglais : adresses traduites", async ({ page }) => {
  await page.goto("/en/notebook");
  await expect(page.getByRole("heading", { level: 1, name: "My notebook" })).toBeVisible();
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL("/en/settings");
  await page.getByRole("link", { name: /My data/ }).click();
  await expect(page).toHaveURL("/en/settings/data");
});
