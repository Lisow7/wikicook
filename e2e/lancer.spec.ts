import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Jalon 6 : pages fixes, pied de page et accueil de lancement (CA13.1, planche J6 B et C1).
const PAGES = [
  ["/fr/mentions-legales", "/en/legal-notice", "Mentions légales", "Legal notice"],
  ["/fr/confidentialite", "/en/privacy", "Vos données", "Your data"],
  ["/fr/conditions", "/en/terms", "Conditions d’utilisation", "Terms of use"],
  ["/fr/regles", "/en/community-rules", "Règles de la communauté", "Community rules"],
  ["/fr/comment-on-verifie", "/en/how-we-check", "Comment on vérifie", "How we check"],
  ["/fr/securite-en-cuisine", "/en/kitchen-safety", "Sécurité en cuisine", "Kitchen safety"],
  ["/fr/accessibilite", "/en/accessibility", "Accessibilité", "Accessibility"],
  ["/fr/a-propos", "/en/about", "À propos", "About"],
] as const;

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

/** Chaque lien interne du texte mène à une page qui existe. */
async function liensInternesOk(page: Page) {
  const liens = await page
    .getByRole("main")
    .locator('a[href^="/"]')
    .evaluateAll((as) => as.map((a) => (a.getAttribute("href") ?? "").split("#")[0] ?? ""));
  for (const lien of new Set(liens)) {
    const statut = (await page.request.get(lien, { maxRedirects: 0 })).status();
    expect(`${lien} : ${statut}`).toBe(`${lien} : 200`);
  }
}

for (const [fr, en, titre, title] of PAGES) {
  test(`page fixe ${fr} : titre, pied de page, accessibilité, version anglaise`, async ({
    page,
  }) => {
    await page.goto(fr);
    await expect(page.getByRole("heading", { level: 1, name: titre })).toBeVisible();
    await expect(page.getByText(/Mis à jour le/)).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await sansViolation(page, fr);
    await liensInternesOk(page);
    const r = await page.goto(en);
    expect(r?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByText("This page is only available in French for now.")).toHaveCount(0);
    await expect(page.getByText(/Updated on/)).toBeVisible();
    await sansViolation(page, en);
    await liensInternesOk(page);
  });
}

test("confidentialité : l'essentiel, puis un sommaire qui mène aux sections", async ({ page }) => {
  await page.goto("/fr/confidentialite");
  await expect(page.getByRole("heading", { name: "L’essentiel" })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Sommaire" })
    .getByRole("link", { name: "Vos droits" })
    .click();
  await expect(page).toHaveURL(/#vos-droits$/);
});

test("pied de page : liens légaux, don inactif, autre langue", async ({ page }) => {
  await page.goto("/fr");
  const pied = page.getByRole("contentinfo");
  await pied.getByRole("link", { name: "Mentions légales" }).click();
  await expect(page).toHaveURL(/\/fr\/mentions-legales$/);
  // Dons : inactifs jusqu'à ce que le site soit complet.
  await expect(page.getByRole("contentinfo").locator("[aria-disabled=true]")).toContainText(
    "Soutenir le projet",
  );
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Soutenir le projet" }),
  ).toHaveCount(0);
  await page.getByRole("contentinfo").getByRole("link", { name: "English" }).click();
  // La même page dans l'autre langue, pas l'accueil.
  await expect(page).toHaveURL(/\/en\/legal-notice$/);
});

test("accueil de lancement : plus de « en construction », les régions avec leurs fiches", async ({
  page,
  isMobile,
}) => {
  await page.goto("/fr");
  await expect(page.getByText("Le site est en construction.")).toHaveCount(0);
  const regions = page.getByRole("region", { name: "Les recettes" });
  // Téléphone : les 8 régions. Dès 600 px (planche F12) : leurs recettes en plus.
  const liens = regions.getByRole("link");
  if (isMobile) await expect(liens).toHaveCount(8);
  else await expect.poll(() => liens.count()).toBeGreaterThan(8);
  await expect(regions.getByRole("link", { name: /^Dal tadka/ })).toHaveCount(isMobile ? 0 : 1);
  await regions.getByRole("link", { name: /^Asie du Sud\b(?!-Est)/ }).click();
  await expect(page).toHaveURL(/\/fr\/recettes\/asie-du-sud$/);
  await expect(page.getByRole("link", { name: /Dal tadka/ })).toBeVisible();
});
