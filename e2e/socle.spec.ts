import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("navigateur en français", () => {
  test.use({ locale: "fr-FR" });
  test("la racine redirige vers le français", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/fr$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });
});

test.describe("navigateur en anglais", () => {
  test.use({ locale: "en-US" });
  test("la racine redirige vers l'anglais", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });
});

test("l'accueil s'affiche en français et en anglais", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Qu’est-ce qu’on cuisine\u202f?",
  );
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What are we cooking?");
});

test("aucune erreur dans la console, CSP comprise", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto("/fr");
  await page.waitForLoadState("networkidle");
  expect(erreurs).toEqual([]);
});

test("les en-têtes de sécurité sont présents", async ({ request }) => {
  const reponse = await request.get("/fr");
  const h = reponse.headers();
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=63072000");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("une page inconnue renvoie 404 avec un lien de retour", async ({ page }) => {
  const reponse = await page.goto("/fr/page-qui-n-existe-pas");
  expect(reponse?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Voir toutes les recettes" })).toBeVisible();
});

test("aucune violation d'accessibilité grave (clair et sombre)", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/fr");
    const resultat = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const graves = resultat.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(graves, `${colorScheme} : ${graves.map((v) => v.id).join(", ")}`).toEqual([]);
  }
});

test("robots.txt interdit l'indexation pendant le développement", async ({ request }) => {
  const reponse = await request.get("/robots.txt");
  expect(await reponse.text()).toContain("Disallow: /");
});

test("les polices sont servies par le site, sans service extérieur", async ({ page }) => {
  const exterieures: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://localhost")) exterieures.push(r.url());
  });
  await page.goto("/fr");
  await page.waitForLoadState("networkidle");
  expect(exterieures).toEqual([]);
  const police = await page
    .getByRole("heading", { level: 1 })
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(police).toMatch(/Bricolage/i);
});
