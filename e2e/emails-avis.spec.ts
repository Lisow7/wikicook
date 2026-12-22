import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Jalon 6, Réglages > E-mails et désinscription (planche J6 A6-A7). Compte créé en vrai par le
// code reçu dans Mailpit ; l'envoi lui-même (adresse, droits, désinscription par jeton) est
// testé par pgTAP (avis_email.test.sql) et les modèles par vitest.
const MAILPIT = "http://127.0.0.1:54324";

async function axe(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

async function creerCompte(page: Page, email: string) {
  await page.goto("/fr/connexion");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByRole("button", { name: "Recevoir un code" }).click();
  await expect(page.getByRole("heading", { name: "Regardez vos e-mails" })).toBeFocused();
  let code = "";
  await expect(async () => {
    const r = await page.request.get(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
    );
    const { messages } = (await r.json()) as { messages: { Subject: string }[] };
    code = /(\d{6})/.exec(messages[0]?.Subject ?? "")?.[1] ?? "";
    expect(code).toHaveLength(6);
  }).toPass({ timeout: 20_000 });
  await page.getByLabel("Code reçu").fill(code);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/fr\/compte\/bienvenue/);
  await page.getByLabel("Nom affiché sur le wiki").fill("Camille");
  await page.getByLabel(/J’ai 15 ans ou plus/).check();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/fr\/carnet/);
}

test("choisir ses e-mails : désactivés par défaut, enregistrés tout de suite", async ({
  page,
}, testInfo) => {
  const email = `avis-${testInfo.project.name}-${Date.now()}@exemple.test`;
  await creerCompte(page, email);
  await page.goto("/fr/reglages");
  await page.getByRole("link", { name: /E-mails/ }).click();
  await expect(page).toHaveURL(/\/fr\/reglages\/emails/);
  await expect(page.getByText(email)).toBeVisible();

  const signalement = page.getByRole("switch", { name: /Mon signalement est corrigé/ });
  const modifications = page.getByRole("switch", { name: /Réponse à mes modifications/ });
  await expect(signalement).not.toBeChecked();
  await expect(modifications).not.toBeChecked();
  await axe(page, "emails");

  await signalement.click();
  await expect(page.getByRole("status")).toHaveText("Activé. C’est enregistré.");
  await page.reload();
  await expect(page.getByRole("switch", { name: /Mon signalement est corrigé/ })).toBeChecked();
  await expect(page.getByRole("switch", { name: /Réponse à mes modifications/ })).not.toBeChecked();
});

test("sans compte : la page invite à se connecter", async ({ page }) => {
  await page.goto("/fr/reglages/emails");
  await expect(page.getByText("Connectez-vous pour choisir vos e-mails.")).toBeVisible();
});

test("désinscription : un passage ne fait rien, le bouton confirme", async ({ page }) => {
  // Jeton bien formé mais inconnu : la base répond « rien à faire », la page le dit.
  const jeton = "3f1c2b8a-9d4e-4c1a-8b2f-0e6d5c4b3a21";
  await page.goto(`/fr/desabonnement?j=${jeton}&t=signalement`);
  await expect(page.getByRole("heading", { name: "Ne plus recevoir ces e-mails" })).toBeVisible();
  await expect(page.getByText("« Mon signalement est corrigé »")).toBeVisible();
  await axe(page, "desabonnement");
  await page.getByRole("button", { name: "Ne plus recevoir" }).click();
  await expect(page).toHaveURL(/\/fr\/desabonnement\?invalide=1/);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Ce lien ne marche pas ou plus.",
  );

  await page.goto("/en/unsubscribe?j=pas-un-jeton&t=tout");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("This link doesn’t work");
});

test("désinscription en un clic (RFC 8058) : réponse sans page", async ({ request }) => {
  const ok = await request.post(
    "/api/avis/desabonner?j=3f1c2b8a-9d4e-4c1a-8b2f-0e6d5c4b3a21&t=modifications",
    {
      headers: { "content-type": "application/x-www-form-urlencoded" },
      data: "List-Unsubscribe=One-Click",
    },
  );
  expect(ok.status()).toBe(200);
  const mauvais = await request.post("/api/avis/desabonner?j=x&t=modifications", {
    headers: { "content-type": "application/x-www-form-urlencoded" },
    data: "List-Unsubscribe=One-Click",
  });
  expect(mauvais.status()).toBe(400);
  const reglages = await request.post("/api/compte/avis", {
    headers: { origin: "https://exemple.test" },
    data: { signalement: true },
  });
  expect(reglages.status()).toBe(403);
});
