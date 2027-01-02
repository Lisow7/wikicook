import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Critère du jalon 4 (sans compte) : favoris et courses gardés sur l'appareil, export et effacement.

const DAL = "/fr/recettes/asie-du-sud/dal-tadka";
const CUISINER = "/fr/cuisiner/asie-du-sud/dal-tadka";

const garder = (page: Page) => page.getByRole("button", { name: /^(Garder|Gardée)$/ });

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    // Page défilée : la barre collante couvre des boutons, ce n'est pas un défaut de taille.
    await page.evaluate(() => window.scrollTo(0, 0));
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("garder une recette, la retrouver dans le carnet, même après rechargement", async ({
  page,
  isMobile,
}) => {
  await page.goto(DAL);
  await expect(page.locator("html")).not.toHaveAttribute("data-carnet-nouveau");
  await garder(page).click();
  await expect(page.getByText("Gardée dans votre carnet.")).toBeVisible();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-carnet-nouveau", "");

  await page.getByRole("link", { name: "Mon carnet" }).click();
  await expect(page).toHaveURL("/fr/carnet");
  const compteurs = page.getByRole("navigation", { name: "Mon carnet" });
  await expect(compteurs.getByRole("link")).toHaveText([
    "1Favoris",
    /Collections/,
    /Courses/,
    /Déjà/,
  ]);
  await expect(page.getByText("il est gardé seulement sur cet appareil")).toBeVisible();
  // La pastille s'efface une fois le carnet ouvert.
  await expect(page.locator("html")).not.toHaveAttribute("data-carnet-nouveau");

  await page.reload();
  // Sur téléphone, les compteurs d'abord ; sur ordinateur, les favoris sont déjà ouverts à droite.
  const dal = page.getByRole("link", { name: /Dal tadka/ });
  await expect(compteurs.getByRole("link", { name: "1 Favoris" })).toBeVisible();
  if (isMobile) await expect(dal).toBeHidden();
  else await expect(dal).toBeVisible();
  await sansViolation(page, "carnet");
  await compteurs.getByRole("link", { name: "1 Favoris" }).click();
  await expect(page).toHaveURL("/fr/carnet?onglet=favoris");
  await expect(dal).toBeVisible();
  // Le clavier suit : la liste ouverte prend le focus.
  await expect(page.getByRole("heading", { level: 2, name: "Favoris" })).toBeFocused();
  if (isMobile) {
    await expect(compteurs).toBeHidden();
    await page.goBack();
    await expect(compteurs).toBeVisible();
    await expect(dal).toBeHidden();
    await page.goForward();
  }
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
  await page.getByRole("link", { name: "Ouvrir la collection Semaine" }).click();
  await expect(page.getByRole("heading", { name: "Semaine" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
  await sansViolation(page, "collection");
  // L'adresse retient la collection ouverte ; la supprimer ramène à la liste, et s'annule.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Semaine" })).toBeVisible();
  await page.getByRole("button", { name: "Supprimer la collection" }).click();
  await expect(page).toHaveURL("/fr/carnet?onglet=collections");
  await page.getByRole("button", { name: "Annuler" }).click();
  await expect(page.getByRole("link", { name: "Ouvrir la collection Semaine" })).toBeVisible();

  await page.goto(DAL);
  await garder(page).click();
  await page.getByRole("button", { name: "Retirer des favoris" }).click();
  await expect(garder(page)).toHaveAttribute("aria-pressed", "false");
});

test("aux courses pour 6 : rangées par rayon, doses additionnées, placard à part", async ({
  page,
}) => {
  await page.goto(DAL);
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  await plus.click();
  await plus.click();
  // Téléphone : au-dessus des ingrédients ; ailleurs : à côté de « Cuisiner ». Même nom partout.
  await page
    .getByRole("button", { name: /^Ajouter aux courses/ })
    .filter({ visible: true })
    .click();
  await expect(page.getByText("Ingrédients ajoutés aux courses, pour 6 personnes.")).toBeVisible();
  await page.getByRole("link", { name: "Voir" }).click();

  await expect(page.getByRole("heading", { level: 2, name: "Courses" })).toBeVisible();
  await expect(page.getByText("Dal tadka · 6")).toBeVisible();
  const epicerie = page.getByRole("region", { name: "Épicerie" });
  await expect(epicerie.getByText("toor dal")).toBeVisible();
  await expect(epicerie.getByText("300 g")).toBeVisible();
  // Ghee du masala (1 c. à soupe) et du tadka (2) : une seule ligne, pour 6 personnes.
  await expect(epicerie.getByText("4 et ½ c. à soupe")).toBeVisible();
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

  // Sur papier : la liste, sans menu ni boutons.
  await page.emulateMedia({ media: "print" });
  await expect(epicerie.getByText("toor dal")).toBeVisible();
  await expect(page.getByRole("button", { name: "Partager" })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  await page.emulateMedia({ media: "screen" });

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
    page.getByRole("button", { name: "Télécharger, pour un autre site" }).click(),
  ]);
  const chemin = await telechargement.path();
  const { readFile } = await import("node:fs/promises");
  const donnees = JSON.parse(await readFile(chemin, "utf8")) as {
    appareil: { carnet: Record<string, unknown> };
  };
  expect(Object.keys(donnees.appareil.carnet)).toContain("favori:asie-du-sud/dal-tadka");

  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Vider cet appareil" }).click();
  await expect(
    page.getByText("C’est fait : plus rien n’est gardé sur cet appareil."),
  ).toBeVisible();
  await page.goto("/fr/carnet?onglet=favoris");
  await expect(page.getByText("Pas encore de favori")).toBeVisible();
});

test("en anglais : adresses traduites", async ({ page }) => {
  await page.goto("/en/notebook");
  await expect(page.getByRole("heading", { level: 1, name: "My notebook" })).toBeVisible();
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page).toHaveURL("/en/settings");
  await page.getByRole("link", { name: /My data/ }).click();
  await expect(page).toHaveURL("/en/settings/data");
});

test.describe("sur iPhone, dans Safari", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });

  test("le carnet prévient qu'il peut être effacé", async ({ page }) => {
    await page.goto("/fr/carnet");
    await expect(page.getByText("Ne perdez pas ce carnet")).toBeVisible();
    await expect(page.getByText("Retrouvez ce carnet partout")).toBeHidden();
  });
});

test("ailleurs, le carnet garde sa phrase habituelle", async ({ page }) => {
  await page.goto("/fr/carnet");
  await expect(page.getByText("Retrouvez ce carnet partout")).toBeVisible();
  await expect(page.getByText("Ne perdez pas ce carnet")).toBeHidden();
});

test("courses cochées très vite : aucun geste perdu", async ({ page }) => {
  await page.goto(DAL);
  await page
    .getByRole("button", { name: /^Ajouter aux courses/ })
    .filter({ visible: true })
    .click();
  await page.getByRole("link", { name: "Voir" }).click();
  const cases = page.locator("main").getByRole("checkbox");
  await expect(cases.first()).toBeVisible();
  const nombre = await cases.count();
  expect(nombre).toBeGreaterThan(3);
  // Tous les clics dans le même tour de boucle, avant la moindre écriture.
  await cases.evaluateAll((l) => l.forEach((c) => (c as HTMLInputElement).click()));
  const cochees = page.getByRole("checkbox", { checked: true });
  await expect(cochees).toHaveCount(nombre);
  // L'écriture suit l'affichage de quelques millisecondes : on la laisse finir avant de recharger.
  await page.waitForTimeout(500);
  await page.reload();
  await expect(cochees).toHaveCount(nombre);
});

test("une lecture ratée sur l'appareil n'efface pas le carnet", async ({ page }) => {
  await page.goto(DAL);
  await garder(page).click();
  await expect(page.getByText("Gardée dans votre carnet.")).toBeVisible();

  // Sur une autre recette, toutes les lectures du stockage échouent, puis on garde quand même.
  await page.goto("/fr/recettes");
  await page.addInitScript(() => {
    if (!location.pathname.includes("/houmous")) return;
    IDBObjectStore.prototype.get = () => {
      throw new DOMException("lecture impossible", "UnknownError");
    };
  });
  await page.goto("/fr/recettes/moyen-orient/houmous");
  await garder(page).click();
  await page.goto("/fr/carnet?onglet=favoris");
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
});
