import { expect, test } from "@playwright/test";

// Jalon 6 : connexion Google par notre propre route. Google lui-même ne peut pas se jouer ici :
// on vérifie l'aller (adresse de Google, état, nonce, PKCE) et les refus du retour.
// En CI, GOOGLE_CLIENT_ID et GOOGLE_ORIGINES sont des valeurs d'essai (.github/workflows/ci.yml).

test.skip(!process.env.GOOGLE_CLIENT_ID, "GOOGLE_CLIENT_ID d'essai absent");

test("Google passe par notre route, avec état, nonce et PKCE", async ({ page }) => {
  // Les redirections ne passent pas par page.route : on suit l'aller à la main, sans aller chez Google.
  const requete = page.request;
  const depart = await requete.get("/api/compte/connexion?fournisseur=google&langue=fr", {
    maxRedirects: 0,
  });
  expect(depart.status()).toBe(303);
  expect(depart.headers()["location"]).toMatch(/\/api\/compte\/google\?langue=fr$/);
  const aller = await requete.get(depart.headers()["location"] ?? "", { maxRedirects: 0 });
  expect(aller.status()).toBe(303);
  const adresse = new URL(aller.headers()["location"] ?? "");
  expect(adresse.origin + adresse.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  const p = adresse.searchParams;
  expect(p.get("client_id")).toBe(process.env.GOOGLE_CLIENT_ID);
  expect(p.get("redirect_uri")).toMatch(/^http:\/\/localhost:\d+\/api\/compte\/google\/retour$/);
  expect(p.get("state")).toMatch(/^[\w-]{40,}$/);
  expect(p.get("nonce")).toMatch(/^[0-9a-f]{64}$/);
  expect(p.get("code_challenge_method")).toBe("S256");
  expect(adresse.toString()).not.toContain("secret");
  // Le cookie de l'aller est HttpOnly et limité aux routes Google.
  const cookie = aller.headers()["set-cookie"] ?? "";
  expect(cookie).toMatch(/^wk_google=/);
  expect(cookie).toMatch(/HttpOnly/i);
  expect(cookie).toMatch(/Path=\/api\/compte\/google/);
  expect(cookie).toMatch(/SameSite=lax/i);

  // Retour avec un état qui ne correspond pas : refusé, et l'aller est consommé.
  const retour = await requete.get("/api/compte/google/retour?code=faux&state=pas-le-bon", {
    maxRedirects: 0,
  });
  expect(retour.status()).toBe(303);
  expect(retour.headers()["location"]).toMatch(/\/fr\/connexion#erreur$/);
  expect(retour.headers()["set-cookie"]).toMatch(/^wk_google=;/);
});

test("un retour de Google sans aller ou refusé ramène à la connexion", async ({ page }) => {
  await page.goto("/api/compte/google/retour?code=x&state=y");
  await expect(page).toHaveURL(/\/fr\/connexion#erreur$/);
  await page.goto("/api/compte/google/retour?error=access_denied");
  await expect(page).toHaveURL(/\/fr\/connexion#erreur$/);
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "La connexion n’a pas abouti.",
  );
});
