import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// Jalon 5, étoiles de fin de recette (CA3.6, planche J5 E3). Le serveur est simulé ; une note
// par personne et la moyenne dès 3 avis sont testées par pgTAP (notes.test.sql).

const CUISINER = "/fr/cuisiner/asie-du-sud/dal-tadka";

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
}

async function finir(page: Page) {
  // Turnstile simulé : le vrai script vient de Cloudflare.
  await page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile = {
        render: (el, o) => { window.__o = o; setTimeout(() => o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); return "w1"; },
        reset: () => { setTimeout(() => window.__o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); },
        remove: () => {},
      };`,
    }),
  );
  await page.goto(CUISINER);
  for (let i = 0; i < 13; i++)
    await page.getByRole("button", { name: /Suivante|C’est parti|Terminer/ }).click();
  await expect(page.getByRole("heading", { name: "C’est prêt." })).toBeVisible();
}

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("noter en fin de recette : étoiles, motifs, merci", async ({ page }) => {
  let envoye: Record<string, unknown> | null = null;
  await page.route("**/api/noter", (r) => {
    envoye = r.request().postDataJSON() as Record<string, unknown>;
    return json(r, { ok: true });
  });
  await finir(page);
  const groupe = page.getByRole("group", { name: /Alors, ce plat/ });
  await expect(groupe).toBeVisible();
  await page.getByRole("button", { name: "Envoyer ma note" }).click();
  await expect(page.getByText("Choisissez de 1 à 5 étoiles.")).toBeVisible();
  expect(envoye).toBeNull();
  await page.locator(`label:has(input[name="etoiles"][value="4"])`).click();
  await expect(page.getByText(/4 sur 5 · «\s*Très bon\s*»/)).toBeVisible();
  await page.getByText("Facile à suivre").click();
  await page.getByText("Quantités fausses").click();
  await expect(page.getByRole("link", { name: "Signaler une quantité" })).toHaveAttribute(
    "href",
    "/fr/signaler/asie-du-sud/dal-tadka?genre=error",
  );
  await sansViolation(page, "noter");
  await page.getByRole("button", { name: "Envoyer ma note" }).click();
  await expect(page.getByText("Merci pour votre note !")).toBeVisible();
  expect(envoye).toEqual({
    fiche: "asie-du-sud/dal-tadka",
    etoiles: 4,
    motifs: ["facile", "quantites"],
    jeton: "XXXX.DUMMY.TOKEN.XXXX",
  });
});

test("au clavier, et « Plus tard » ferme sans rien envoyer", async ({ page }) => {
  let appels = 0;
  await page.route("**/api/noter", (r) => {
    appels += 1;
    return json(r, { ok: true });
  });
  await finir(page);
  await page.getByRole("radio", { name: "1 étoile" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "3 étoiles" })).toBeChecked();
  await page.getByRole("button", { name: "Plus tard" }).click();
  await expect(page.getByRole("group", { name: /Alors, ce plat/ })).toBeHidden();
  expect(appels).toBe(0);
});

test("trop de notes ou serveur en panne : message clair, la note reste", async ({ page }) => {
  let reponse = { statut: 429, erreur: "trop" };
  await page.route("**/api/noter", (r) => json(r, { erreur: reponse.erreur }, reponse.statut));
  await finir(page);
  await page.locator(`label:has(input[name="etoiles"][value="5"])`).click();
  await page.getByRole("button", { name: "Envoyer ma note" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Trop de notes" })).toBeVisible();
  reponse = { statut: 503, erreur: "indisponible" };
  await page.getByRole("button", { name: "Envoyer ma note" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "le serveur ne répond pas" }),
  ).toBeVisible();
  await expect(page.getByRole("radio", { name: "5 étoiles" })).toBeChecked();
});
