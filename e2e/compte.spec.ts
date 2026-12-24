import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Jalon 4, partie compte (CA8.1, CA8.3, CA8.4). Les réponses du compte sont simulées : la
// connexion Google ou Discord ne peut pas se jouer ici. Les routes elles-mêmes sont testées
// plus bas sans session (refus attendus).

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

const CONNECTE = {
  connecte: true,
  profil: true,
  pseudo: "Lina",
  nomPropose: "Lina M.",
  fournisseur: "google",
};

async function compte(page: Page, etat: object) {
  await page.route("**/api/compte", (r) => r.fulfill({ json: etat }));
}

test("se connecter : Google et Discord passent par notre serveur, l'échec s'affiche", async ({
  page,
}) => {
  await page.goto("/fr/connexion");
  await expect(page.getByRole("link", { name: "Continuer avec Google" })).toHaveAttribute(
    "href",
    "/api/compte/connexion?fournisseur=google&langue=fr",
  );
  await expect(page.getByRole("link", { name: "Continuer avec Discord" })).toHaveAttribute(
    "href",
    "/api/compte/connexion?fournisseur=discord&langue=fr",
  );
  await expect(page.locator("main").getByRole("alert")).toBeHidden();
  await sansViolation(page, "connexion");
  await page.goto("/fr/connexion#erreur");
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "La connexion n’a pas abouti.",
  );
  await page.goto("/en/sign-in");
  await expect(page.getByRole("link", { name: "Continue with Google" })).toBeVisible();
});

test("carnet sans compte : rien n'est envoyé, lien pour se connecter", async ({ page }) => {
  await compte(page, { connecte: false });
  let envois = 0;
  await page.route("**/api/carnet", (r) => {
    envois += 1;
    return r.fulfill({ status: 401, json: {} });
  });
  await page.goto("/fr/carnet");
  await expect(page.getByText("il est gardé seulement sur cet appareil")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Se connecter" })).toBeVisible();
  await sansViolation(page, "carnet-sans-compte");
  expect(envois).toBe(0);
});

test("la connexion est visible partout, puis l'initiale la remplace sans clignoter", async ({
  page,
}) => {
  await page.goto("/fr");
  const connexion = page.getByRole("link", { name: /^(Se connecter|Connexion)$/ });
  const rond = page.getByRole("link", { name: /^Compte( et réglages)?$/ });
  for (const largeur of [390, 820, 1280]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    await expect(connexion).toBeVisible();
    await expect(rond).toBeHidden();
  }
  await sansViolation(page, "accueil-sans-compte");

  // Connecté : le carnet lit le compte, l'initiale est gardée sur l'appareil.
  await compte(page, CONNECTE);
  await page.route("**/api/carnet", (r) => r.fulfill({ json: { elements: {} } }));
  await page.goto("/fr/carnet");
  await expect(rond).toBeVisible();
  await expect(page.getByText("il est gardé seulement sur cet appareil")).toBeHidden();
  await page.goto("/fr", { waitUntil: "commit" });
  for (const largeur of [390, 820, 1280]) {
    await page.setViewportSize({ width: largeur, height: 800 });
    await expect(rond).toBeVisible();
    await expect(connexion).toBeHidden();
  }
  await sansViolation(page, "accueil-connecte");

  // Déjà connecté, la page de connexion mène au compte ; se déconnecter ramène « Se connecter ».
  await page.goto("/fr/connexion");
  await expect(page).toHaveURL(/\/fr\/reglages$/);
  await page.route("**/api/compte/deconnexion", (r) => r.fulfill({ json: { ok: true } }));
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(rond).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem("wk-compte"))).toBeNull();
});

test("carnet connecté : première synchronisation et résumé de la fusion", async ({ page }) => {
  await compte(page, CONNECTE);
  await page.route("**/api/carnet", (r) =>
    r.fulfill({
      json: {
        elements: {
          "favori:asie-du-sud/dal-tadka": {
            v: { titre: "Dal tadka", region: "asie-du-sud", slug: "dal-tadka", ajouteLe: 1 },
            t: 5,
          },
          "collection:c1": { v: { nom: "Semaine", fiches: ["asie-du-sud/dal-tadka"] }, t: 6 },
        },
      },
    }),
  );
  await page.goto("/fr/carnet?synchro=premiere");
  await expect(page.getByText("Tout est réuni, rien n’est perdu.")).toBeVisible();
  await expect(page.getByText(/rassemblés.: 1 favori et 1 collection\./)).toBeVisible();
  await expect(page.getByText("Synchronisé avec votre compte.")).toBeVisible();
  await expect(page.getByRole("link", { name: "1 Favoris" })).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/carnet$/);
  await sansViolation(page, "carnet-connecte");
});

test("carnet : un relecteur voit combien de personnes attendent, les autres ne voient rien", async ({
  page,
}) => {
  await page.route("**/api/carnet", (r) => r.fulfill({ json: { elements: {} } }));
  await page.route("**/api/relecture", (r) =>
    r.fulfill({ json: { propositions: [{}, {}], signalements: [{}], fiches: [{}] } }),
  );
  await compte(page, CONNECTE);
  await page.goto("/fr/carnet?synchro=premiere");
  await expect(page.getByText("Synchronisé avec votre compte.")).toBeVisible();
  await expect(page.getByRole("link", { name: /^À faire/ })).toHaveCount(0);
  // Carnet vide des deux côtés : pas de « 0 favori ».
  await expect(page.getByText("Tout est réuni")).toHaveCount(0);
  await compte(page, { ...CONNECTE, relecteur: true });
  await page.goto("/fr/carnet");
  await expect(page.getByRole("link", { name: "À faire 3" })).toBeVisible();
  await sansViolation(page, "carnet-relecteur");
});

test("carnet : base injoignable, le carnet reste lisible", async ({ page }) => {
  await compte(page, CONNECTE);
  await page.route("**/api/carnet", (r) => r.fulfill({ status: 503, json: {} }));
  await page.goto("/fr/carnet");
  await expect(
    page.getByText("Synchronisation impossible pour l’instant.", { exact: false }),
  ).toBeVisible();
});

test("créer le compte : la case 15 ans est obligatoire", async ({ page }) => {
  await compte(page, {
    connecte: true,
    profil: false,
    nomPropose: "Lina M.",
    fournisseur: "discord",
  });
  let corps: unknown = null;
  await page.route("**/api/compte/profil", (r) => {
    corps = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/carnet", (r) => r.fulfill({ json: { elements: {} } }));
  await page.goto("/fr/compte/bienvenue");
  await expect(page.getByText("Connecté avec Discord")).toBeVisible();
  await expect(page.getByLabel("Nom affiché sur le wiki")).toHaveValue("Lina M.");
  await sansViolation(page, "bienvenue");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Cochez cette case");
  expect(corps).toBeNull();
  await page.getByLabel(/J’ai 15 ans ou plus/).check();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/fr\/carnet/);
  expect(corps).toEqual({ pseudo: "Lina M.", quinzeAns: true, langue: "fr" });
});

test("réglages et mes données connectés, puis suppression du compte", async ({ page }) => {
  await compte(page, CONNECTE);
  await page.route("**/api/compte/deconnexion", (r) => r.fulfill({ json: { ok: true } }));
  await page.goto("/fr/reglages");
  await expect(page.getByText("Lina")).toBeVisible();
  await expect(page.getByText("par Google")).toBeVisible();
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page.getByText("Déconnecté. Votre carnet reste sur cet appareil.")).toBeVisible();

  await page.goto("/fr/reglages/donnees");
  await expect(page.getByRole("heading", { name: "Sur votre compte" })).toBeVisible();
  await page.getByRole("link", { name: "Supprimer mon compte…" }).click();
  await expect(page).toHaveURL(/\/fr\/reglages\/supprimer$/);
  await sansViolation(page, "supprimer");

  let confirme: unknown = null;
  await page.route("**/api/compte/supprimer", (r) => {
    confirme = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await page.getByRole("button", { name: "Supprimer" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Cochez la case");
  expect(confirme).toBeNull();
  await page.getByLabel("J’ai compris, c’est définitif.").check();
  await page.getByRole("button", { name: "Supprimer" }).click();
  await expect(page.getByText("Compte supprimé.", { exact: false })).toBeVisible();
  expect(confirme).toEqual({ confirmation: true });
});

test("les routes du compte refusent sans session ou depuis un autre site", async ({
  request,
  baseURL,
}) => {
  const autreSite = await request.post("/api/carnet", {
    data: { elements: {} },
    headers: { Origin: "https://exemple.com" },
  });
  expect(autreSite.status()).toBe(403);
  for (const route of ["/api/carnet", "/api/compte/supprimer", "/api/compte/profil"]) {
    const r = await request.post(route, { data: {}, headers: { Origin: baseURL ?? "" } });
    // 400 (corps refusé), 401 (pas de session) ou 503 (base absente) : jamais 200.
    expect([400, 401, 503], route).toContain(r.status());
    expect(r.headers()["cache-control"]).toContain("no-store");
  }
  const etat = await request.get("/api/compte");
  expect((await etat.json()) as object).toMatchObject({ connecte: false });
});
