import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// « Je veux cette recette » et l'ardoise (planche « Toutes les recettes », validée le 25/12/2026).
// L'ardoise affichée vient de la base locale (supabase/seed.sql). Les envois sont simulés, sauf dans
// le dernier test ; les droits et le compte des voix sont testés par pgTAP (demandes.test.sql).
test.skip(!process.env.SUPABASE_URL, "Demande la base locale (SUPABASE_URL)");

const PHO = "00000000-0000-4000-8000-00000000a001";

const json = (route: Route, corps: unknown, status = 200) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });

/** Turnstile simulé : le vrai script vient de Cloudflare. */
const fauxTurnstile = (page: Page) =>
  page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile = {
        render: (el, o) => { window.__o = o; setTimeout(() => o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); return "w1"; },
        reset: () => {}, remove: () => {},
      };`,
    }),
  );

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

const feuille = (page: Page) => page.getByRole("dialog", { name: "Je veux cette recette" });

test("chercher un plat absent, puis le demander", async ({ page }) => {
  const envois: unknown[] = [];
  await page.route("**/api/demandes", (r) => {
    envois.push(r.request().postDataJSON());
    return json(r, { id: "00000000-0000-4000-8000-00000000b001", statut: "pending", voix: 1 });
  });
  await page.goto("/fr/recherche?q=zapiekanka");
  await expect(page.getByRole("heading", { name: /Pas encore de «\szapiekanka\s»/ })).toBeVisible();
  await page.getByRole("link", { name: "Je veux cette recette" }).click();

  const nom = page.getByLabel("Nom du plat");
  await expect(nom).toHaveValue("zapiekanka");
  await expect(page).toHaveURL(/\/fr\/ardoise$/);
  await sansViolation(page, "feuille");

  // Déjà sur le site, ou déjà demandé : c'est dit pendant la frappe.
  await nom.fill("houmous");
  await expect(feuille(page).getByRole("link", { name: "Houmous" })).toHaveAttribute(
    "href",
    "/fr/recettes/moyen-orient/houmous",
  );
  await nom.fill("acaraje");
  await expect(feuille(page).getByText(/27 personnes la demandent déjà/)).toBeVisible();
  await nom.fill("");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(feuille(page).getByText("Écrivez le nom du plat.")).toBeVisible();
  await expect(nom).toBeFocused();
  expect(envois).toEqual([]);

  await nom.fill("Zapiekanka");
  await page.getByLabel(/Pays ou région/).fill("Pologne");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(feuille(page)).toBeHidden();
  await expect(page.getByRole("status")).toContainText(/C’est noté\s: Zapiekanka\./);
  expect(envois).toEqual([
    { nom: "Zapiekanka", pays: "Pologne", langue: "fr", site: "", jeton: "" },
  ]);
  // Rien n'est affiché avant l'accord d'un relecteur.
  await expect(page.getByRole("listitem").filter({ hasText: "Zapiekanka" })).toHaveCount(0);
});

test("voter à l'ardoise, retirer sa voix, et une panne qui ne compte pas", async ({ page }) => {
  let statut = 200;
  const envois: unknown[] = [];
  await page.route("**/api/demandes/voix", (r) => {
    const corps = r.request().postDataJSON() as { oui: boolean };
    envois.push(corps);
    return json(r, statut === 200 ? { voix: corps.oui ? 39 : 38 } : {}, statut);
  });
  await page.goto("/fr/ardoise");
  const lignes = page.locator("ol > li");
  await expect(lignes.first()).toContainText("Bún chả");
  const bunCha = lignes.filter({ hasText: "Bún chả" }).getByRole("button");
  await expect(bunCha).toHaveText("38 Moi aussi");
  // Une recette en cours d'écriture ne se vote plus.
  await expect(lignes.filter({ hasText: "Causa limeña" })).toContainText("En train d’être écrite");
  await expect(lignes.filter({ hasText: "Causa limeña" }).getByRole("button")).toHaveCount(0);

  await bunCha.click();
  await expect(bunCha).toHaveText("39 Je la veux");
  await expect(bunCha).toHaveAttribute("aria-pressed", "true");
  await sansViolation(page, "ardoise");
  await page.reload();
  await expect(bunCha).toHaveText("39 Je la veux");
  await bunCha.click();
  await expect(bunCha).toHaveText("38 Moi aussi");
  await expect.poll(() => envois).toHaveLength(2);

  statut = 503;
  await bunCha.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Le serveur ne répond pas" }),
  ).toBeVisible();
  await expect(bunCha).toHaveText("38 Moi aussi");
  await expect(bunCha).toHaveAttribute("aria-pressed", "false");
});

test("la recherche connaît l'ardoise : « Je la veux aussi »", async ({ page }) => {
  await fauxTurnstile(page);
  const jetons: string[] = [];
  await page.route("**/api/demandes/voix", (r) => {
    const { jeton } = r.request().postDataJSON() as { jeton: string };
    jetons.push(jeton);
    // Première visite : le serveur demande d'abord l'anti-robot.
    return jeton ? json(r, { voix: 39 }) : json(r, { erreur: "robot" }, 403);
  });
  await page.goto("/fr/recherche?q=bun+cha");
  await expect(page.getByRole("heading", { name: /arrive peut-être bientôt/ })).toBeVisible();
  await expect(page.getByText(/personnes demandent déjà Bún chả \(Viêt Nam\)/)).toBeVisible();
  await sansViolation(page, "recherche");
  await expect(page.getByRole("link", { name: "Ce n’est pas ce plat" })).toHaveAttribute(
    "href",
    "/fr/ardoise?plat=bun+cha",
  );
  await page.getByRole("button", { name: "Je la veux aussi" }).click();
  await expect(page.getByRole("heading", { name: "Votre voix est comptée" })).toBeVisible();
  await expect.poll(() => jetons).toEqual(["", "XXXX.DUMMY.TOKEN.XXXX"]);
  await expect(page.getByText("39 personnes veulent Bún chả.")).toBeVisible();

  await page.goto("/fr/recherche?q=causa");
  await expect(page.getByText(/Quelqu’un écrit Causa limeña en ce moment/)).toBeVisible();
});

test("trop de demandes, puis une demande écrite sans réseau", async ({ page, context }) => {
  let statut = 429;
  const envois: { nom: string }[] = [];
  await page.route("**/api/demandes", (r) => {
    envois.push(r.request().postDataJSON() as { nom: string });
    return json(
      r,
      statut === 200 ? { id: PHO, statut: "listed", voix: 39 } : { erreur: "trop" },
      statut,
    );
  });
  await page.goto("/fr/ardoise");
  const demander = async (nom: string) => {
    await page.getByRole("button", { name: "Demander une autre recette" }).click();
    await page.getByLabel("Nom du plat").fill(nom);
    await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  };
  await demander("Zapiekanka");
  await expect(page.getByRole("heading", { name: /Vous avez de l’appétit/ })).toBeVisible();
  await sansViolation(page, "trop");
  await page.getByRole("button", { name: "Voir l’ardoise" }).click();

  statut = 200;
  await context.setOffline(true);
  await demander("Bun cha");
  await expect(page.getByRole("status")).toContainText(/Votre demande est gardée ici\s: Bun cha\./);
  expect(envois).toHaveLength(1);
  await context.setOffline(false);
  // Le réseau revient : elle part toute seule, et rejoint le plat déjà demandé.
  await expect(page.getByRole("status")).toContainText(/«\sBun cha\s» est déjà à l’ardoise/);
  await expect(page.locator("ol > li").first().getByRole("button")).toHaveText("39 Je la veux");
  expect(envois.map((e) => e.nom)).toEqual(["Zapiekanka", "Bun cha"]);
});

test("« Ma participation » suit les demandes, jusqu'à la recette", async ({ page }) => {
  const demande = (n: number, nom: string, statut: string, plus = {}) => ({
    id: `00000000-0000-4000-8000-00000000c00${n}`,
    nom,
    statut,
    voix: n,
    reponse: null,
    region: null,
    slug: null,
    a_moi: true,
    cree_le: "2026-12-20T10:00:00Z",
    ...plus,
  });
  await page.route("**/api/participation", (r) =>
    json(r, {
      code: null,
      compte: false,
      signalements: [],
      demandes: [
        demande(1, "Houmous", "published", { region: "moyen-orient", slug: "houmous" }),
        demande(2, "Zapiekanka", "pending"),
        demande(3, "Mon chat", "refused", { reponse: "Pas un plat." }),
      ],
    }),
  );
  await page.goto("/fr/participation");
  await page.getByRole("tab", { name: "Recettes demandées" }).click();
  const ligne = (nom: string) => page.getByRole("listitem").filter({ hasText: nom });
  await expect(ligne("Houmous")).toContainText("En ligne");
  await expect(ligne("Houmous").getByRole("link", { name: "Voir la recette" })).toHaveAttribute(
    "href",
    "/fr/recettes/moyen-orient/houmous",
  );
  await expect(ligne("Zapiekanka")).toContainText("Bientôt lue");
  await expect(ligne("Mon chat")).toContainText("Pas un plat.");
  await sansViolation(page, "participation");
});

test("pour de vrai, sans compte : la demande arrive dans « Ma participation »", async ({
  page,
  isMobile,
}) => {
  test.skip(!process.env.DISCORD_WEBHOOK_SIGNALEMENTS, "Session anonyme seulement en CI");
  await fauxTurnstile(page);
  const nom = `Plat d’essai ${isMobile ? "du téléphone" : "de l’ordinateur"} ${Date.now()}`;
  await page.goto("/en/chalkboard");
  await page.getByRole("button", { name: "Request another recipe" }).click();
  await page.getByLabel("Name of the dish").fill(nom);
  await page.getByRole("button", { name: "Send my request" }).click();
  await expect(page.getByRole("status")).toContainText(`Got it: ${nom}.`);
  await page.getByRole("link", { name: "Follow my requests" }).click();
  await page.getByRole("tab", { name: "Requested recipes" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: nom })).toContainText(
    "To be read soon",
  );
});
