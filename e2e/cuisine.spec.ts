import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const DAL = "/fr/recettes/asie-du-sud/dal-tadka";
const CUISINER = "/fr/cuisiner/asie-du-sud/dal-tadka";
const MINUTE = 60_000;

const titre = (page: Page) => page.getByRole("heading", { level: 1 });
const suivante = (page: Page) =>
  page.getByRole("button", { name: /Suivante|C’est parti|Terminer/ });

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const resultat = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(resultat.violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("la fiche ouvre le mode cuisine, qui commence par « Avant de commencer »", async ({
  page,
}) => {
  await page.goto(DAL);
  await page.getByRole("link", { name: /^Cuisiner( pas à pas)?/ }).click();
  await expect(page).toHaveURL(CUISINER);
  await expect(titre(page)).toHaveText("Dal tadka");
  await expect(page.getByText("Sortez le matériel")).toBeVisible();
  await expect(page.getByText(/petite poêle/i)).toBeVisible();
  await suivante(page).click();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 1 sur 12");
  await expect(page.getByText("Rincer 200 g de toor dal")).toBeVisible();
  // Le repère à guetter est sur sa propre ligne, sans répéter la phrase.
  await expect(page.getByText(/^jusqu’à ce que l’eau soit presque claire$/)).toBeVisible();
});

test("avant de commencer : la liste se coche, et les grandes quantités préviennent", async ({
  page,
}) => {
  await page.goto(CUISINER);
  const liste = page.getByRole("group", { name: /^Sortez et pesez/ });
  await expect(liste.getByText(/^0 sur \d+$/)).toBeVisible();
  const premier = liste.getByRole("checkbox").first();
  await premier.check();
  await expect(liste.getByText(/^1 sur \d+$/)).toBeVisible();
  // La coche est gardée avec la recette en cours.
  await page.reload();
  await expect(premier).toBeChecked();
  const avertissement = page.getByText(/^Les quantités ont beaucoup changé/);
  await expect(avertissement).toBeHidden();
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  for (let i = 0; i < 5; i++) await plus.click();
  await expect(avertissement).toBeVisible();
  await sansViolation(page, "avant de commencer");
});

test("écran qui peut s'éteindre : dit à la première étape, sans bouger l'ouverture", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "wakeLock", {
      value: { request: () => Promise.reject(new Error("refusé")) },
    }),
  );
  await page.goto(CUISINER);
  await expect(page.locator("[data-pret]")).toBeVisible();
  const message = page.getByText(/^L’écran peut s’éteindre/);
  await expect(message).toHaveCount(0);
  await suivante(page).click();
  await expect(message).toBeVisible();
});

test("l'étape dit comment préparer l'ingrédient", async ({ page }) => {
  await page.goto("/fr/cuisiner/asie-du-sud/butter-chicken");
  const oignon = page.getByRole("checkbox", { name: /Oignon/ }).first();
  await expect(oignon).toHaveAccessibleName(/haché|émincé|en /);
});

test("les doses suivent le nombre de personnes choisi avant de commencer", async ({ page }) => {
  await page.goto(CUISINER);
  const plus = page.getByRole("button", { name: "Une personne de plus" });
  await plus.click();
  await plus.click();
  await expect(page.getByRole("heading", { name: "Dal tadka pour 6" })).toBeVisible();
  await suivante(page).click();
  await expect(page.locator("#zone-etape strong").first()).toHaveText("300 g de toor dal");
});

test("mains sales : moitié droite = suivante, moitié gauche = précédente", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "geste tactile, sur téléphone");
  await page.goto(CUISINER);
  await suivante(page).click();
  const zone = (await page.locator("#zone-etape").boundingBox())!;
  const bas = zone.y + zone.height - 20;
  await page.touchscreen.tap(zone.x + zone.width * 0.8, bas);
  await expect(titre(page)).toHaveText("Dal tadka · Étape 2 sur 12");
  await page.touchscreen.tap(zone.x + zone.width * 0.2, bas);
  await expect(titre(page)).toHaveText("Dal tadka · Étape 1 sur 12");
  // Toucher une case à cocher ne change pas d'étape.
  await page.getByLabel("Toor dal").click();
  await expect(page.getByLabel("Toor dal")).toBeChecked();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 1 sur 12");
});

test("au clavier : flèches gauche et droite", async ({ page, isMobile }) => {
  test.skip(isMobile, "clavier, sur ordinateur");
  await page.goto(CUISINER);
  await expect(page.locator("[data-pret]")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(titre(page)).toHaveText("Dal tadka · Étape 2 sur 12");
  await page.keyboard.press("ArrowLeft");
  await expect(titre(page)).toHaveText("Dal tadka · Étape 1 sur 12");
});

test("deux minuteurs, chacun lié à son étape, et l'alerte quand l'un finit", async ({ page }) => {
  await page.clock.install();
  await page.goto(CUISINER);
  await suivante(page).click();
  await suivante(page).click();
  await page.getByRole("button", { name: /Lancer le minuteur : 40 min/ }).click();
  // Le minuteur lancé ne se propose plus une seconde fois.
  await expect(page.getByRole("button", { name: /Lancer le minuteur : 40 min/ })).toBeHidden();
  for (let i = 0; i < 4; i++) await suivante(page).click();
  await page.getByRole("button", { name: /Lancer le minuteur : 7 min/ }).click();
  const minuteurs = page.getByRole("region", { name: "Minuteurs" });
  await expect(minuteurs.getByRole("button")).toHaveCount(2);
  await expect(minuteurs).toContainText("Étape 2 · Les lentilles");
  await expect(minuteurs).toContainText("Étape 6 · Le masala");

  await suivante(page).click();
  await page.clock.runFor(7 * MINUTE + 2000);
  const alerte = page.getByRole("alert").filter({ hasText: "c’est l’heure" });
  await expect(alerte).toContainText("Le masala : c’est l’heure");
  await expect(alerte).toContainText("Vérifiez : les tomates fondent.");
  await sansViolation(page, "alerte");
  await alerte.getByRole("button", { name: "Arrêter" }).click();
  await expect(alerte).toBeHidden();
  await expect(minuteurs.getByRole("button")).toHaveCount(1);
});

test("écran couché : ingrédients puis minuteurs à droite, moitié droite = suivante", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.goto(CUISINER);
  await page.locator("[data-pret]").waitFor();
  await suivante(page).click();
  await suivante(page).click();
  await page.getByRole("button", { name: "Lancer le minuteur : 40 min" }).click();
  const texte = (await page.getByText(/^Cuire à couvert avec/).boundingBox())!;
  const ingredients = page.getByRole("group", { name: "Ingrédients de l’étape" });
  const minuteurs = page.getByRole("region", { name: "Minuteurs" });
  const [i, m] = [(await ingredients.boundingBox())!, (await minuteurs.boundingBox())!];
  expect(texte.x + texte.width).toBeLessThan(i.x);
  expect(m.x).toBeCloseTo(i.x, 0);
  expect(i.y + i.height).toBeLessThanOrEqual(m.y);
  await sansViolation(page, "étape couchée");
  if (!isMobile) return;
  await page.touchscreen.tap(1100, 640);
  await expect(titre(page)).toHaveText("Dal tadka · Étape 3 sur 12");
  await page.touchscreen.tap(100, 640);
  await expect(titre(page)).toHaveText("Dal tadka · Étape 2 sur 12");
});

test("un minuteur ne cache pas le début de l'étape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(CUISINER);
  await page.locator("[data-pret]").waitFor();
  await suivante(page).click();
  await suivante(page).click();
  await page.getByRole("button", { name: "Lancer le minuteur : 40 min" }).click();
  const minuteur = (await page
    .getByRole("region", { name: "Minuteurs" })
    .getByRole("button")
    .boundingBox())!;
  const haut = (await page.getByText(/^Étape 2 · Les lentilles · 40/).boundingBox())!;
  expect(minuteur.y + minuteur.height).toBeLessThanOrEqual(haut.y);
});

test("la liste des minuteurs : pause, minuteur libre et promesse honnête", async ({ page }) => {
  await page.clock.install();
  await page.goto(CUISINER);
  await suivante(page).click();
  await suivante(page).click();
  await page.getByRole("button", { name: /Lancer le minuteur : 40 min/ }).click();
  await page.getByRole("button", { name: /Étape 2 · Les lentilles/ }).click();
  const feuille = page.getByRole("dialog", { name: "Minuteurs" });
  await expect(feuille).toBeVisible();
  await expect(feuille).toContainText("Ce qui dépend de l’appareil");
  await sansViolation(page, "feuille");
  await feuille.getByRole("button", { name: "Pause" }).click();
  await expect(feuille.getByRole("button", { name: "Reprendre" })).toBeVisible();
  await feuille.getByRole("button", { name: "+ Lancer" }).click();
  await expect(page.getByRole("region", { name: "Minuteurs" }).getByRole("button")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(feuille).toBeHidden();
});

test("notifications : l'état se lit, le bouton répond, une réponse tardive est vue", async ({
  page,
}) => {
  // Un navigateur qui réduit sa question à une icône : la demande reste sans réponse.
  await page.addInitScript(() => {
    const faux = { permission: "default", requestPermission: () => new Promise(() => {}) };
    Object.defineProperty(window, "Notification", { value: faux });
  });
  await page.goto(CUISINER);
  await suivante(page).click();
  await suivante(page).click();
  await page.getByRole("button", { name: /Lancer le minuteur : 40 min/ }).click();
  await page.getByRole("button", { name: /Étape 2 · Les lentilles/ }).click();
  const feuille = page.getByRole("dialog", { name: "Minuteurs" });
  await expect(feuille.getByText("désactivées")).toBeVisible();
  await feuille.getByRole("button", { name: "Activer" }).click();
  await expect(feuille.getByRole("status")).toContainText("Répondez à la question");
  await sansViolation(page, "notifications");

  const repondre = (permission: string) =>
    page.evaluate((v) => {
      (Notification as unknown as { permission: string }).permission = v;
    }, permission);
  await repondre("denied");
  await expect(feuille.getByText("bloquées", { exact: true })).toBeVisible();
  await expect(feuille.getByRole("status")).toContainText("à gauche de l’adresse");
  await expect(feuille.getByRole("button", { name: "Activer" })).toBeHidden();
  await repondre("granted");
  await expect(feuille.getByText("activées", { exact: true })).toBeVisible();
  await expect(feuille.getByRole("status")).toBeEmpty();
});

test("la recette en cours est reprise après un rechargement et depuis la fiche", async ({
  page,
}) => {
  await page.goto(CUISINER);
  for (let i = 0; i < 4; i++) await suivante(page).click();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 4 sur 12");
  await page.reload();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 4 sur 12");
  await page.goto(DAL);
  await expect(page.getByText("Vous en étiez à l’étape 4")).toBeVisible();
  await page.getByRole("link", { name: "Reprendre" }).click();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 4 sur 12");
  await page.goto(DAL);
  await page.getByRole("button", { name: "Abandonner cette recette" }).click();
  await expect(page.getByText("Vous en étiez")).toBeHidden();
  await page.reload();
  await expect(page.getByRole("link", { name: /^Cuisiner( pas à pas)?/ })).toBeVisible();
  await expect(page.getByText("Vous en étiez")).toBeHidden();
});

test("la fin : restes, aucune question « testée », et la recette est oubliée", async ({ page }) => {
  await page.goto(CUISINER);
  for (let i = 0; i < 13; i++) await suivante(page).click();
  await expect(titre(page)).toHaveText("Dal tadka · terminé");
  await expect(page.getByRole("heading", { name: "C’est prêt." })).toBeVisible();
  await expect(page.getByText("3 mois au congélateur, sans le tadka.")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/testée/i);
  await sansViolation(page, "fin");
  await page.goto(DAL);
  await expect(page.getByText("Vous en étiez")).toBeHidden();
});

test("aucune violation d'accessibilité avant de commencer et sur une étape", async ({ page }) => {
  await page.goto(CUISINER);
  await sansViolation(page, "avant");
  await suivante(page).click();
  await suivante(page).click();
  await sansViolation(page, "étape 2");
});

test("cibles tactiles d'au moins 44 px et aucune erreur dans la console", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto(CUISINER);
  await suivante(page).click();
  await suivante(page).click();
  const hauteurs = await page
    .locator("button:visible, nav a:visible, header a:visible")
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(Math.min(...hauteurs)).toBeGreaterThanOrEqual(44);
  await page.waitForLoadState("networkidle");
  expect(erreurs).toEqual([]);
});

test("hors connexion, la recette déjà ouverte reste cuisinable", async ({ page, context }) => {
  await page.goto(CUISINER);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Laisser le service worker garder la page et ses fichiers.
  await expect
    .poll(() => page.evaluate(async () => (await caches.keys()).length), { timeout: 10_000 })
    .toBeGreaterThan(0);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.reload();
  await expect(titre(page)).toHaveText(/^Dal tadka( · Étape \d+ sur 12)?$/);
  await expect(page.getByText("Pas de réseau.")).toBeVisible();
  await suivante(page).click();
  await expect(titre(page)).toHaveText("Dal tadka · Étape 1 sur 12");
  await context.setOffline(false);
});

test("l'application est installable : manifeste et icônes", async ({ request }) => {
  const manifeste = await (await request.get("/manifest.webmanifest")).json();
  expect(manifeste.display).toBe("standalone");
  // S'ouvre dans la dernière langue choisie, sans devenir une autre application.
  expect(manifeste.start_url).toBe("/");
  expect(manifeste.id).toBe("/fr");
  for (const icone of manifeste.icons) {
    const r = await request.get(icone.src);
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toBe("image/png");
  }
  const sw = await request.get("/sw.js");
  expect(sw.headers()["cache-control"]).toContain("no-cache");
});

test("le nombre de personnes choisi sur la recette suit en cuisine, puis au retour", async ({
  page,
}) => {
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Une personne de plus" }).click();
  await page
    .getByRole("link", { name: /^Cuisiner/ })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Dal tadka pour 5" })).toBeVisible();
  await page.getByRole("button", { name: "Une personne de plus" }).click();
  await expect(page.getByRole("heading", { name: "Dal tadka pour 6" })).toBeVisible();
  await page.getByRole("link", { name: /Recette$/ }).click();
  await expect(page.getByRole("group", { name: "Pour combien" }).getByRole("status")).toContainText(
    "6",
  );
});
