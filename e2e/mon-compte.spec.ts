import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// « Mon compte » (planche du 2026-12-25). Les écrans d'abord, avec des réponses simulées ; puis, tout
// en bas, le parcours entier en vrai contre la base locale, avec les codes lus dans Mailpit.
const MAILPIT = "http://127.0.0.1:54324";

const RESUME = {
  nom: "Lina Morel",
  creeLe: "2026-10-04T10:00:00Z",
  email: "lina@exemple.test",
  emails: 1,
  seulAdmin: false,
  chiffres: {
    favoris: 12,
    collections: 1,
    cuisines: 5,
    publiees: 2,
    attente: 1,
    signalements: 0,
    notes: 3,
  },
  connexions: [
    {
      id: "11111111-1111-4111-8111-111111111111",
      fournisseur: "google",
      email: "lina@exemple.test",
      retirable: true,
      adresseApres: "lina.discord@exemple.test",
    },
    {
      id: "22222222-2222-4222-8222-222222222222",
      fournisseur: "discord",
      email: "lina.discord@exemple.test",
      retirable: true,
      adresseApres: "lina@exemple.test",
    },
  ],
};

async function resume(page: Page, change: object = {}) {
  await page.route("**/api/compte/resume", (r) => r.fulfill({ json: { ...RESUME, ...change } }));
  await page.route("**/api/compte", (r) =>
    r.fulfill({ json: { connecte: true, profil: true, pseudo: RESUME.nom } }),
  );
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

test("mon compte : l'essentiel d'un coup d'œil, et une porte pour chaque chose", async ({
  page,
}) => {
  await resume(page);
  await page.goto("/fr/compte");
  await expect(page.getByRole("heading", { name: "Lina Morel" })).toBeVisible();
  await expect(page.getByText("Membre depuis octobre 2026")).toBeVisible();
  const favoris = page.getByRole("link", { name: "12 favoris" });
  await expect(favoris).toHaveAttribute("href", "/fr/carnet?onglet=favoris");
  await expect(page.getByRole("link", { name: "1 collection" })).toBeVisible();
  for (const [nom, adresse] of [
    [/^Nom affiché Lina Morel/, "/fr/compte/nom"],
    [/^Adresse e-mail lina@exemple\.test/, "/fr/compte/adresse"],
    [/^Se connecter avec Google, Discord/, "/fr/compte/connexions"],
    [/^Ma participation 3 modifications/, "/fr/participation"],
    [/^Ma table/, "/fr/ma-table"],
    [/^E-mails/, "/fr/reglages/emails"],
    [/^Apparence et langue/, "/fr/reglages"],
    [/^Mes données/, "/fr/reglages/donnees"],
    [/^Se déconnecter/, "/fr/compte/deconnexion"],
    [/^Supprimer mon compte/, "/fr/reglages/supprimer"],
  ] as const) {
    await expect(page.getByRole("main").getByRole("link", { name: nom })).toHaveAttribute(
      "href",
      adresse,
    );
  }
  await sansViolation(page, "mon compte");
  await page.goto("/en/account");
  await expect(page.getByText("Member since October 2026")).toBeVisible();
});

test("mon compte sans connexion, compte pas terminé, serveur en panne", async ({ page }) => {
  const repondre = (status: number) =>
    page.route("**/api/compte/resume", (r) => r.fulfill({ status, json: {} }));
  await repondre(401);
  await page.goto("/fr/compte");
  await expect(page.getByRole("main").getByRole("link", { name: "Se connecter" })).toBeVisible();
  await repondre(403);
  await page.goto("/fr/compte/nom");
  await expect(page.getByRole("main").getByRole("link")).toHaveAttribute(
    "href",
    "/fr/compte/bienvenue",
  );
  await repondre(503);
  await page.goto("/fr/compte");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Le serveur ne répond pas");
  await resume(page);
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByRole("heading", { name: "Lina Morel" })).toBeVisible();
});

test("changer de nom : aperçu, nom réservé, puis retour avec un mot", async ({ page }) => {
  await resume(page);
  await page.goto("/fr/compte/nom");
  const champ = page.getByRole("textbox", { name: "Votre nom sur le wiki" });
  await expect(champ).toHaveValue("Lina Morel");
  await page.route("**/api/compte/nom", (r) =>
    r.fulfill({ status: 409, json: { erreur: "reserve" } }),
  );
  await champ.fill("Admin");
  await expect(page.getByText("Admin a précisé la cuisson des lentilles")).toBeVisible();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.locator("#nom-erreur")).toContainText("réservé à l’équipe du site");
  await expect(champ).toHaveAttribute("aria-invalid", "true");
  await sansViolation(page, "nom");

  let envoye: unknown = null;
  await page.route("**/api/compte/nom", (r) => {
    envoye = r.request().postDataJSON();
    return r.fulfill({ json: { nom: "Lina" } });
  });
  await champ.fill("Lina");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page).toHaveURL(/\/fr\/compte$/);
  await expect(page.getByRole("status")).toHaveText("Votre nom est enregistré.");
  expect(envoye).toEqual({ nom: "Lina" });
  // Dit une seule fois.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Lina Morel" })).toBeVisible();
  await expect(page.getByText("Votre nom est enregistré.")).toHaveCount(0);
});

test("connexions : ajouter, adresse déjà prise ailleurs, retirer après une question", async ({
  page,
}) => {
  await resume(page, { connexions: [{ ...RESUME.connexions[0], retirable: false }] });
  await page.goto("/fr/compte/connexions#deja-prise");
  await expect(page.getByRole("status")).toContainText("ouvre déjà un autre compte WikiCook");
  await expect(page).toHaveURL(/\/fr\/compte\/connexions$/);
  // La seule connexion ne se retire pas : pas de bouton qui échouerait.
  await expect(page.getByRole("button", { name: "Retirer Google" })).toHaveCount(0);
  await page.route("**/api/compte/connexions/ajouter", (r) =>
    r.fulfill({ json: { aller: "/fr/regles" } }),
  );
  await page.getByRole("button", { name: "Ajouter Discord" }).click();
  await expect(page).toHaveURL(/\/fr\/regles$/);

  await resume(page);
  await page.goto("/fr/compte/connexions#ajoutee");
  await expect(page.getByRole("status")).toContainText("C’est ajouté.");
  let retiree: unknown = null;
  await page.route("**/api/compte/connexions/retirer", (r) => {
    retiree = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await page.getByRole("button", { name: "Retirer Google" }).click();
  const question = page.getByRole("group", { name: /Retirer Google/ });
  await expect(question).toContainText(
    "L’adresse de votre compte deviendra lina.discord@exemple.test.",
  );
  await expect(question.getByRole("button", { name: "Garder" })).toBeFocused();
  await sansViolation(page, "connexions");
  await question.getByRole("button", { name: "Garder" }).click();
  await expect(question).toBeHidden();
  await expect(page.getByRole("button", { name: "Retirer Google" })).toBeFocused();
  expect(retiree).toBeNull();
  await page.getByRole("button", { name: "Retirer Google" }).click();
  await question.getByRole("button", { name: "Retirer" }).click();
  await expect(page.getByRole("status")).toHaveText("Google est retiré.");
  await expect(page.getByRole("status")).toBeFocused();
  expect(retiree).toEqual({ id: RESUME.connexions[0]?.id, langue: "fr" });
});

test("se déconnecter : l'appareil n'est vidé qu'une fois la session fermée", async ({ page }) => {
  await resume(page);
  await page.goto("/fr/compte/deconnexion");
  await page.evaluate(() => localStorage.setItem("wk-table", "gluten"));
  await page.getByRole("checkbox", { name: /Effacer aussi le carnet/ }).check();
  await sansViolation(page, "déconnexion");
  await page.route("**/api/compte/deconnexion", (r) => r.fulfill({ status: 503, json: {} }));
  await page.getByRole("button", { name: "Se déconnecter de tous les appareils" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("wk-table"))).toBe("gluten");

  let corps: unknown = null;
  await page.route("**/api/compte/deconnexion", (r) => {
    corps = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await page.getByRole("button", { name: "Se déconnecter de tous les appareils" }).click();
  await expect(page.getByRole("heading", { name: "À bientôt, Lina Morel" })).toBeFocused();
  expect(corps).toEqual({ partout: true });
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("mes données avec un compte : vider ferme d'abord la session", async ({ page }) => {
  await resume(page);
  await page.goto("/fr/reglages/donnees");
  await expect(page.getByRole("heading", { name: "Sur votre compte" })).toBeVisible();
  await sansViolation(page, "mes données");
  await page.evaluate(() => localStorage.setItem("wk-table", "gluten"));

  // La base ne répond pas : aucun fichier plutôt qu'un fichier incomplet.
  await page.route("**/api/compte/donnees", (r) => r.fulfill({ status: 503, json: {} }));
  await page.getByRole("button", { name: "Télécharger, à lire" }).click();
  await expect(page.getByText("le fichier serait incomplet")).toBeVisible();
  await page.route("**/api/compte/donnees", (r) =>
    r.fulfill({ json: { profil: { pseudo: "Lina Morel" } } }),
  );
  const [fichier] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Télécharger, à lire" }).click(),
  ]);
  expect(fichier.suggestedFilename()).toMatch(/^mes-donnees-wikicook-\d{4}-\d{2}-\d{2}\.html$/);
  const { readFile } = await import("node:fs/promises");
  const lu = await readFile(await fichier.path(), "utf8");
  expect(lu).toContain("<dd>Lina Morel</dd>");
  expect(lu).toContain("<dd>Gluten</dd>");

  page.on("dialog", (d) => void d.accept());
  await page.route("**/api/compte/deconnexion", (r) => r.fulfill({ status: 503, json: {} }));
  await page.getByRole("button", { name: "Vider et se déconnecter" }).click();
  await expect(page.getByText("rien n’a été effacé")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("wk-table"))).toBe("gluten");
  await page.route("**/api/compte/deconnexion", (r) => r.fulfill({ json: { ok: true } }));
  await page.getByRole("button", { name: "Vider et se déconnecter" }).click();
  await expect(page.getByText("la session est fermée")).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("supprimer : vrais nombres, case, session finie, puis la fin", async ({ page }) => {
  await resume(page);
  await page.goto("/fr/reglages/supprimer");
  await expect(page.getByText("Votre carnet : 12 favoris, 1 collection")).toBeVisible();
  await expect(page.getByText("dont 1 en attente de relecture")).toBeVisible();
  await expect(page.getByText(/Vos 2 modifications publiées, signées/)).toBeVisible();
  await sansViolation(page, "supprimer");

  let envois = 0;
  let reponse: { status: number; json: object } = { status: 401, json: { erreur: "connexion" } };
  await page.route("**/api/compte/supprimer", (r) => {
    envois += 1;
    expect(r.request().postDataJSON()).toEqual({ confirmation: true });
    return r.fulfill(reponse);
  });
  const bouton = page.getByRole("button", { name: "Supprimer mon compte" });
  const alerte = page.getByRole("main").getByRole("alert");
  await bouton.click();
  await expect(alerte).toContainText("Cochez la case");
  expect(envois).toBe(0);
  await page.getByRole("checkbox", { name: "J’ai compris, c’est définitif." }).check();
  // Une session finie ne doit jamais passer pour une suppression réussie.
  await bouton.click();
  await expect(alerte).toContainText("votre compte n’est pas supprimé");
  await expect(alerte.getByRole("link", { name: "Se connecter" })).toBeVisible();
  reponse = { status: 503, json: {} };
  await bouton.click();
  await expect(alerte).toContainText("Le serveur ne répond pas");
  reponse = { status: 200, json: { ok: true, courriel: true } };
  await page.getByRole("checkbox", { name: "Vider aussi cet appareil" }).check();
  await bouton.click();
  await expect(page.getByRole("heading", { name: "Votre compte est supprimé" })).toBeFocused();
  await expect(page.getByText("Un e-mail vous le confirme.")).toBeVisible();
  await expect(page.getByText("Cet appareil ne garde plus rien.")).toBeVisible();
  await sansViolation(page, "supprimé");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("supprimer : le seul administrateur est arrêté avant", async ({ page }) => {
  await resume(page, { seulAdmin: true });
  await page.goto("/fr/reglages/supprimer");
  await expect(page.getByText("Ce compte est le seul administrateur")).toBeVisible();
  await expect(page.getByRole("button", { name: "Supprimer mon compte" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Télécharger mes données avant" })).toBeVisible();
});

/** Le dernier code reçu par cette adresse. */
async function code(page: Page, email: string): Promise<string> {
  let lu = "";
  await expect(async () => {
    const r = await page.request.get(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
    );
    const { messages } = (await r.json()) as { messages: { Subject: string }[] };
    lu = /(\d{6})/.exec(messages[0]?.Subject ?? "")?.[1] ?? "";
    expect(lu).toHaveLength(6);
  }).toPass({ timeout: 20_000 });
  return lu;
}

test("en vrai : créer, renommer, changer d'adresse, tout reprendre, supprimer", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  // Anti-robot simulé, comme dans signaler.spec.ts : la clé d'essai accepte tout jeton.
  await page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile={render:(el,o)=>{setTimeout(()=>o.callback("XXXX.DUMMY.TOKEN.XXXX"),50);return "w1"},reset:()=>{},remove:()=>{}};`,
    }),
  );
  const base = `${testInfo.project.name}-${Date.now()}@exemple.test`;
  const [ancienne, nouvelle] = [`avant-${base}`, `apres-${base}`];
  await page.goto("/fr/connexion");
  await page.getByLabel("Adresse e-mail").fill(ancienne);
  await page.getByRole("button", { name: "Recevoir un code" }).click();
  await page.getByLabel("Code reçu").fill(await code(page, ancienne));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/fr\/compte\/bienvenue/);
  await page.getByLabel(/J’ai 15 ans ou plus/).check();
  await page.getByLabel("Nom affiché sur le wiki").fill("Équipe WikiCook");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("réservé à l’équipe");
  await page.getByLabel("Nom affiché sur le wiki").fill("Camille");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/fr\/carnet/);

  await page.goto("/fr/compte/nom");
  await page.getByRole("textbox", { name: "Votre nom sur le wiki" }).fill("Lina Morel");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("heading", { name: "Lina Morel" })).toBeVisible();

  await page.getByRole("link", { name: /^Adresse e-mail/ }).click();
  await page.getByRole("textbox", { name: "Nouvelle adresse" }).fill(ancienne);
  await page.getByRole("button", { name: "Recevoir le code" }).click();
  await expect(page.locator("#adresse-erreur")).toContainText("déjà l’adresse de votre compte");
  await page.getByRole("textbox", { name: "Nouvelle adresse" }).fill(nouvelle);
  await page.getByRole("button", { name: "Recevoir le code" }).click();
  await expect(page.getByRole("heading", { name: "Regardez vos e-mails" })).toBeFocused();
  const recu = await code(page, nouvelle);
  await page.getByLabel("Code reçu").fill(recu === "000000" ? "111111" : "000000");
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.locator("#adresse-erreur")).toContainText("Ce code ne marche pas");
  await sansViolation(page, "adresse");
  await page.getByLabel("Code reçu").fill(recu);
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByRole("status")).toContainText("Votre adresse est changée.");
  await expect(page.getByRole("link", { name: /^Adresse e-mail/ })).toContainText(nouvelle);

  const donnees = await (await page.request.get("/api/compte/donnees")).text();
  expect(donnees).toContain("Lina Morel");
  expect(donnees).toContain(nouvelle);
  // L'ancienne adresse n'est plus gardée nulle part.
  expect(donnees).not.toContain(ancienne);

  await page.goto("/fr/reglages/supprimer");
  await page.getByRole("checkbox", { name: "J’ai compris, c’est définitif." }).check();
  await page.getByRole("button", { name: "Supprimer mon compte" }).click();
  await expect(page.getByRole("heading", { name: "Votre compte est supprimé" })).toBeFocused();
  expect((await page.request.get("/api/compte/resume")).status()).toBe(401);
});
