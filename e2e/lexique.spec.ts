import { readFileSync, readdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Lexique et régions avec les étiquettes (planche F16, C1 à C3 ; planche F12, D3 à D5).

async function poserTable(page: Page, mots: string) {
  await page.addInitScript((m) => localStorage.setItem("wk-table", m), mots);
}

test("un mot : l'essentiel se lit sans rien ouvrir", async ({ page }) => {
  await page.goto("/fr/lexique/asa-foetida");
  const enBref = page.getByRole("list", { name: "En bref" });
  await expect(enBref.getByRole("listitem")).toHaveText([/Végan/, /Gluten/, "Bocal fermé"]);
  await expect(page.getByText("Presque toujours coupée à la farine de blé")).toHaveCount(1);
  const remplacer = page.getByRole("region", { name: "Remplacer 1 pincée" });
  await expect(remplacer).toContainText("1 gousse d’ail en plus");
  await expect(remplacer).toContainText("Ne rien mettre");
  await expect(page.getByRole("region", { name: "En pratique" })).toContainText("gras chaud");
  await page
    .getByRole("region", { name: "Dans les recettes" })
    .getByRole("link", { name: "Dal tadka" })
    .click();
  await expect(page).toHaveURL(/\/fr\/recettes\/asie-du-sud\/dal-tadka$/);
});

test("un mot réagit à « ma table », remplacements compris", async ({ page }) => {
  await poserTable(page, "soja vegan");
  await page.goto("/fr/lexique/sauce-poisson");
  const enBref = page.getByRole("list", { name: "En bref" });
  await expect(enBref.getByText("Pas végan")).toBeVisible();
  await expect(enBref.getByText("à éviter pour votre table")).toHaveCount(1);
  const soja = page.getByRole("region", { name: /^Remplacer/ }).locator('[data-pas-pour="soja"]');
  await expect(soja).toContainText("Contient : Soja, à éviter pour votre table");
});

test("partager un mot : son adresse est copiée si le navigateur ne partage pas", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.goto("/fr/lexique/ghee");
  await page.getByRole("button", { name: "Partager" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Lien copié." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/fr\/lexique\/ghee$/);
});

test("une catégorie : une ligne par mot, les lettres qui existent, l'allergène au bout", async ({
  page,
}) => {
  await page.goto("/fr/lexique/herbes-et-epices");
  const lettres = page.getByRole("navigation", { name: "Aller à la lettre" });
  // Une lettre par initiale présente, dans l'ordre : la liste suit les fichiers du lexique.
  const dossier = "content/lexique/herbes-et-epices";
  const initiales = readdirSync(dossier).map(
    (f) => /^nom: "?(.)/m.exec(readFileSync(`${dossier}/${f}`, "utf8"))![1]!,
  );
  await expect(lettres.getByRole("link")).toHaveText([...new Set(initiales)].sort());
  await lettres.getByRole("link", { name: "P" }).click();
  await expect(page.getByRole("link", { name: /^Paprika/ })).toBeInViewport();
  await expect(page.getByRole("link", { name: /^Asa-fœtida/ })).toHaveAccessibleName(
    /hing.*contient : gluten/,
  );
  await expect(page.getByRole("link", { name: /^Bouquet garni/ })).toHaveAccessibleName(
    /Traces : céleri/,
  );
  // Trois mots seulement : pas de lettres.
  await page.goto("/fr/lexique/materiel");
  await expect(page.getByRole("link", { name: "Fouet" })).toBeVisible();
  await expect(lettres).toHaveCount(0);
});

test("le sommaire : les catégories sur téléphone, tous les mots au-delà", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/lexique");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(7);
  await expect(page.getByRole("link", { name: "Garam masala" })).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("link", { name: "Garam masala" }).click();
  await expect(page).toHaveURL(/\/fr\/lexique\/garam-masala$/);
  // Les catégories restent à gauche, avec celle du mot.
  await expect(
    page.getByRole("navigation", { name: /^Lexique/ }).getByRole("link", { name: /^Herbes/ }),
  ).toHaveAttribute("aria-current", "true");
});

test("une région : étiquettes sous chaque recette, ingrédients repliés après neuf", async ({
  page,
}) => {
  await page.goto("/fr/recettes/asie-du-sud");
  const dal = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: /^Dal tadka/ }) });
  await expect(dal.getByRole("listitem").filter({ visible: true })).toHaveText([
    "55 min",
    "Végétarien",
    /Gluten/,
    /Lait/,
  ]);
  const avec = page.getByRole("region", { name: "On y cuisine avec" });
  const toorDal = avec.getByRole("link", { name: "Toor dal" });
  await expect(toorDal).toBeHidden();
  await avec.getByText(/^\+ \d+/).click();
  await expect(toorDal).toBeVisible();
  await toorDal.click();
  await expect(page).toHaveURL(/\/fr\/lexique\/toor-dal$/);
});

for (const schema of ["light", "dark"] as const) {
  test(`aucun défaut d'accessibilité, avec « ma table » réglée (${schema})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: schema });
    await poserTable(page, "gluten celeri vegan");
    for (const adresse of [
      "/fr/lexique",
      "/fr/lexique/ingredients",
      "/fr/lexique/pate-d-arachide",
      "/fr/lexique/bouillon",
      "/fr/recettes/mediterranee",
      "/en/glossary/asa-foetida",
    ]) {
      await page.goto(adresse);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations, adresse).toEqual([]);
      const deborde = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(deborde, `${adresse} déborde`).toBeLessThanOrEqual(0);
    }
  });
}

test("un mot se signale : lequel, ce qui ne va pas, et une source s'ajoute", async ({ page }) => {
  await page.goto("/fr/lexique/ghee");
  await page.getByRole("link", { name: "Signaler", exact: true }).click();
  await expect(page).toHaveURL(/\/fr\/signaler\/lexique\/ghee/);
  await expect(page.getByText("ghee, dans le lexique")).toBeVisible();
  await page.getByText("La définition est fausse").click();
  await expect(page.getByRole("radio", { name: "La définition est fausse" })).toBeChecked();
});
