import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Jalon 6, connexion par e-mail (CA8.1, planche J6 A). Le parcours se joue en vrai contre la base
// locale : Supabase envoie l'e-mail à Mailpit (boîte de test locale), d'où on lit le code et le lien.
const MAILPIT = "http://127.0.0.1:54324";

function adresse(testInfo: { project: { name: string } }, nom: string) {
  return `${nom}-${testInfo.project.name}-${Date.now()}@exemple.test`;
}

async function dernierEmail(page: Page, email: string): Promise<{ code: string; lien: string }> {
  let trouve: { code: string; lien: string } | null = null;
  await expect(async () => {
    const r = await page.request.get(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
    );
    const { messages } = (await r.json()) as { messages: { ID: string }[] };
    expect(messages.length).toBeGreaterThan(0);
    const m = await page.request.get(`${MAILPIT}/api/v1/message/${messages[0]?.ID ?? ""}`);
    const { HTML, Subject } = (await m.json()) as { HTML: string; Subject: string };
    const code = /(\d{6})/.exec(Subject)?.[1];
    const lien = /href="([^"]*token_hash[^"]*)"/.exec(HTML)?.[1]?.replaceAll("&amp;", "&");
    expect(code).toBeTruthy();
    expect(lien).toBeTruthy();
    trouve = { code: code!, lien: lien! };
  }).toPass({ timeout: 20_000 });
  return trouve!;
}

async function demanderCode(page: Page, email: string) {
  await page.goto("/fr/connexion");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByRole("button", { name: "Recevoir un code" }).click();
  await expect(page.getByRole("heading", { name: "Regardez vos e-mails" })).toBeFocused();
}

test("se connecter par e-mail avec le code, puis créer le compte", async ({ page }, testInfo) => {
  const email = adresse(testInfo, "code");
  await demanderCode(page, email);
  await expect(page.getByText(`Nous avons envoyé un code à ${email}.`)).toBeVisible();
  // Plus qu'une chose à faire : recopier le code.
  await expect(page.getByRole("link", { name: "Continuer avec Google" })).toBeHidden();
  await expect(
    page.getByRole("button", { name: /Renvoyer le code \(dans \d+ s\)/ }),
  ).toBeDisabled();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `code/${colorScheme} : ${v.id}`)).toEqual([]);
  }

  const { code } = await dernierEmail(page, email);
  const faux = code === "000000" ? "111111" : "000000";
  await page.getByLabel("Code reçu").fill(faux);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("#email-erreur")).toContainText("Ce code ne marche pas");
  await expect(page.getByLabel("Code reçu")).toHaveAttribute("aria-invalid", "true");

  // Collé depuis l'e-mail avec une espace au milieu : accepté.
  await page.getByLabel("Code reçu").fill(`${code.slice(0, 3)} ${code.slice(3)}`);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/fr\/compte\/bienvenue/);
  await expect(page.getByText(`Connecté avec l’adresse ${email}`)).toBeVisible();
  await page.getByLabel("Nom affiché sur le wiki").fill("Camille");
  await page.getByLabel(/J’ai 15 ans ou plus/).check();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/fr\/carnet/);
});

test("le lien de l'e-mail connecte une fois, puis ne marche plus", async ({ page }, testInfo) => {
  const email = adresse(testInfo, "lien");
  await demanderCode(page, email);
  const { lien } = await dernierEmail(page, email);
  expect(new URL(lien).pathname).toBe("/api/compte/retour/email");
  await page.goto(lien);
  await expect(page).toHaveURL(/\/fr\/compte\/bienvenue/);
  // Déjà servi : retour à la connexion avec un message clair.
  await page.context().clearCookies();
  await page.goto(lien);
  await expect(page).toHaveURL(/\/fr\/connexion#lien-expire/);
  await expect(page.locator("#lien-expire")).toContainText("Ce lien ne marche plus.");
});

test("adresse incomplète : erreur reliée au champ, rien n'est envoyé", async ({ page }) => {
  let envois = 0;
  await page.route("**/api/compte/email", (r) => {
    envois += 1;
    return r.continue();
  });
  await page.goto("/fr/connexion");
  await page.getByLabel("Adresse e-mail").fill("camille@");
  await page.getByRole("button", { name: "Recevoir un code" }).click();
  await expect(page.locator("#email-erreur")).toContainText(
    "Cette adresse ne semble pas complète.",
  );
  await expect(page.getByLabel("Adresse e-mail")).toHaveAttribute("aria-invalid", "true");
  expect(envois).toBe(0);
});

test("routes e-mail : origine étrangère et format refusés", async ({ request }) => {
  const autre = await request.post("/api/compte/email", {
    headers: { origin: "https://exemple.test" },
    data: { email: "a@exemple.test", langue: "fr", jeton: "x" },
  });
  expect(autre.status()).toBe(403);
  const format = await request.post("/api/compte/email/verifier", {
    headers: { origin: "http://localhost:3100" },
    data: { email: "a@exemple.test", code: "12", langue: "fr" },
  });
  expect(format.status()).toBe(400);
});

test("deviner le code : refusé après dix essais, le lien de l’e-mail marche encore", async ({
  page,
}, testInfo) => {
  const email = adresse(testInfo, "devine");
  await demanderCode(page, email);
  const { code, lien } = await dernierEmail(page, email);
  const essayer = (essai: string) =>
    page.evaluate(
      ([e, c]) =>
        fetch("/api/compte/email/verifier", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: e, code: c, langue: "fr" }),
        }).then((r) => r.status),
      [email, essai],
    );
  const faux = code === "000000" ? "111111" : "000000";
  // Un essai de plus que la limite de deux quarts d'heure : le test peut en chevaucher deux.
  const statuts: number[] = [];
  for (let i = 0; i < 21; i++) statuts.push(await essayer(faux));
  expect(statuts[0]).toBe(400);
  expect(statuts.at(-1)).toBe(429);
  // Même le bon code est refusé, et le message dit quoi faire.
  await page.getByLabel("Code reçu").fill(code);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("#email-erreur")).toContainText("Ouvrez le lien « Me connecter »");
  await page.goto(lien);
  await expect(page).toHaveURL(/\/fr\/compte\/bienvenue/);
});
