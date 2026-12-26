import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Jalon 5, signaler (CA10.1 à CA10.4, planche J5 A et B).
// Les premiers tests simulent la réponse du serveur ; le dernier passe par la vraie base, la vraie
// session anonyme et le faux Discord local (seulement là où la base locale tourne : la CI).

const FICHE = "/fr/signaler/asie-du-sud/dal-tadka";

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

/** Turnstile simulé : le vrai script vient de Cloudflare ; ici, un jeton d'essai tout de suite. */
async function fauxTurnstile(page: Page) {
  await page.route("https://challenges.cloudflare.com/**", (r) =>
    r.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile = {
        render: (el, o) => { setTimeout(() => o.callback("XXXX.DUMMY.TOKEN.XXXX"), 50); return "w1"; },
        reset: () => {}, remove: () => {},
      };`,
    }),
  );
}

test("la fiche mène à « Signaler », qui propose les deux chemins", async ({ page }) => {
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Plus d’actions" }).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /Signaler un problème/ })
    .click();
  await expect(page).toHaveURL(FICHE);
  await expect(page.getByRole("heading", { name: /Que voulez-vous signaler/ })).toBeVisible();
  await expect(page.getByText("Sur la recette Dal tadka.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Une erreur dans la recette/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Un contenu illicite/ })).toBeVisible();
  await sansViolation(page, "signaler-choix");
});

test("sans recette dans l'adresse, on demande laquelle avant d'envoyer", async ({ page }) => {
  await page.goto("/fr/signaler");
  await page.getByRole("button", { name: /Une erreur dans la recette/ }).click();
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText("Choisissez une recette de la liste.")).toBeVisible();
  await page.getByLabel(/Quelle recette/).fill("dal tadka");
  await expect(page).toHaveURL(/\/fr\/signaler\/asie-du-sud\/dal-tadka\?genre=error/);
});

test("erreur : « Où » prérempli depuis l'adresse, champs vérifiés, code de suivi affiché", async ({
  page,
}) => {
  await fauxTurnstile(page);
  let recu: Record<string, unknown> | null = null;
  await page.route("**/api/signaler", async (r) => {
    recu = r.request().postDataJSON() as Record<string, unknown>;
    await r.fulfill({ json: { numero: 412, code: "#K7F3-92QD", le: "2026-12-16T22:10:00Z" } });
  });
  await page.goto(`${FICHE}?genre=error&cible=etape:1:2`);
  const ou = page.getByLabel("Où");
  await expect(ou).toHaveValue("etape:1:2");
  // La citation de l'étape préremplit « Ce qui est écrit ».
  await expect(page.getByLabel("Ce qui est écrit")).not.toHaveValue("");
  await sansViolation(page, "signaler-erreur");

  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText("Choisissez une réponse.")).toBeVisible();
  expect(recu).toBeNull();

  await page.getByRole("button", { name: "Temps", exact: true }).click();
  await page
    .getByLabel("Ce qui serait juste")
    .fill("Plutôt 50 min à 1 h si les lentilles sont vieilles.");
  await page.getByRole("button", { name: "Je l’ai cuisinée" }).click();
  await page.getByRole("button", { name: "Envoyer" }).click();

  await expect(page.getByRole("heading", { name: "Merci, c’est envoyé." })).toBeVisible();
  await expect(page.getByText("#K7F3-92QD")).toBeVisible();
  await expect(page.getByText(/Signalement n° 412/)).toBeVisible();
  expect(recu).toMatchObject({
    genre: "error",
    fiche: "asie-du-sud/dal-tadka",
    cible: "etape:1:2",
    type: "temps",
    comment: ["cuisine"],
    jeton: "XXXX.DUMMY.TOKEN.XXXX",
  });
  await sansViolation(page, "signaler-envoye");
  // Le brouillon est effacé une fois parti.
  expect(await page.evaluate(() => localStorage.getItem("wk-signaler-brouillon"))).toContain(
    '"type":""',
  );
});

test("illicite : nom, e-mail et déclaration de bonne foi obligatoires", async ({ page }) => {
  await fauxTurnstile(page);
  let recu: Record<string, unknown> | null = null;
  await page.route("**/api/signaler", async (r) => {
    recu = r.request().postDataJSON() as Record<string, unknown>;
    await r.fulfill({ json: { numero: 413, code: "#K7F3-92QD", le: "2026-12-16T22:10:00Z" } });
  });
  await page.goto(FICHE);
  await page.getByRole("button", { name: /Un contenu illicite/ }).click();
  await expect(page.getByRole("heading", { name: "Un contenu illicite" })).toBeFocused();
  await page.getByRole("button", { name: "Envoyer le signalement" }).click();
  await expect(page.getByText("Cochez la déclaration pour envoyer.")).toBeVisible();
  await expect(page.getByText("Écrivez une adresse e-mail valide.")).toBeVisible();
  await sansViolation(page, "signaler-illicite-erreurs");

  await page.getByRole("button", { name: "Texte ou photo copiés" }).click();
  await page.getByLabel("Où").selectOption("page");
  await page
    .getByLabel(/Pourquoi est-ce illicite/)
    .fill("La photo vient de mon site, publiée sans mon accord.");
  await page.getByLabel("Nom", { exact: true }).fill("Lina Martin");
  await page.getByLabel("E-mail").fill("lina@exemple.test");
  await page.getByLabel(/bonne foi/).check();
  await page.getByRole("button", { name: "Envoyer le signalement" }).click();
  await expect(page.getByText(/votre signalement n° 413 est enregistré/)).toBeVisible();
  expect(recu).toMatchObject({
    genre: "illegal",
    type: "copie",
    bonneFoi: true,
    nom: "Lina Martin",
  });
});

test("échecs : trop d'envois, anti-robot, serveur en panne ; le texte reste gardé", async ({
  page,
}) => {
  await fauxTurnstile(page);
  const reponses = [
    { status: 429, json: { erreur: "trop" }, texte: "5 signalements en une heure" },
    { status: 403, json: { erreur: "robot" }, texte: "Vérification anti-robot ratée" },
    { status: 503, json: { erreur: "indisponible" }, texte: "Le serveur ne répond pas" },
  ];
  let i = 0;
  await page.route("**/api/signaler", (r) => {
    const rep = reponses[i] ?? reponses[2]!;
    i += 1;
    return r.fulfill({ status: rep.status, json: rep.json });
  });
  await page.goto(`${FICHE}?genre=error`);
  await page.getByLabel("Où").selectOption("temps");
  await page.getByRole("button", { name: "Quantité" }).click();
  await page.getByLabel("Ce qui serait juste").fill("25 g de ghee");
  for (const rep of reponses) {
    await page.getByRole("button", { name: "Envoyer" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText(rep.texte);
    await expect(page.getByText("Votre texte est gardé sur cet appareil")).toBeVisible();
    await page.getByRole("button", { name: "Réessayer" }).click();
    await expect(page.getByLabel("Ce qui serait juste")).toHaveValue("25 g de ghee");
  }
  // Après un rechargement aussi.
  await page.reload();
  await expect(page.getByLabel("Ce qui serait juste")).toHaveValue("25 g de ghee");
});

const REFUSE = "77777777-7777-4777-8777-777777777777";

test("« Ma participation » : liste, statuts, réponse du relecteur, vide et panne", async ({
  page,
}) => {
  await page.route("**/api/participation", (r) =>
    r.fulfill({
      json: {
        code: "#K7F3-92QD",
        compte: false,
        signalements: [
          {
            numero: 398,
            genre: "error",
            region: "asie-du-sud",
            slug: "dal-tadka",
            titre: "Dal tadka",
            cible: "ingredient:ghee",
            type: "quantite",
            statut: "fixed",
            reponse: "Merci, c’était une faute de frappe.",
            cree_le: "2026-12-02T10:00:00Z",
            maj_le: "2026-12-04T10:00:00Z",
          },
          {
            numero: 350,
            genre: "error",
            region: "asie-du-sud",
            slug: "dal-tadka",
            titre: "Dal tadka",
            cible: "sources",
            type: "source",
            statut: "refused",
            reponse: "La fiche cite déjà deux sources qui disent 40 min.",
            cree_le: "2026-11-28T10:00:00Z",
            maj_le: "2026-11-29T10:00:00Z",
            recours: { id: REFUSE, texte: null, contestable: true },
          },
        ],
      },
    }),
  );
  await page.goto("/fr/participation");
  await expect(page.getByText("Code de suivi #K7F3-92QD · 2 signalements")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dal tadka · ingrédient ghee" })).toBeVisible();
  await expect(page.getByText("Corrigé", { exact: true })).toBeVisible();
  await expect(page.getByText("Refusé", { exact: true })).toBeVisible();
  await expect(page.getByText("Merci, c’était une faute de frappe.")).toBeVisible();
  await sansViolation(page, "participation");

  // Contester le refus : dire pourquoi, une panne garde le texte, puis la confirmation.
  let statut = 503;
  let envoye: unknown = null;
  await page.route("**/api/participation/contester", (r) => {
    envoye = r.request().postDataJSON();
    return r.fulfill({ status: statut, json: {} });
  });
  const champ = page.getByLabel("Contester");
  await expect(champ).toHaveCount(1);
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText("Dites pourquoi, en quelques mots.")).toBeVisible();
  await champ.fill("Mon livre dit 50 min.");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText(/Votre texte est gardé ici/)).toBeVisible();
  await expect(champ).toHaveValue("Mon livre dit 50 min.");
  await sansViolation(page, "contester");
  statut = 200;
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText(/Un relecteur va relire votre demande/)).toBeFocused();
  await expect(page.getByText("Mon livre dit 50 min.")).toBeVisible();
  await expect(champ).toHaveCount(0);
  expect(envoye).toEqual({
    genre: "signalement",
    id: REFUSE,
    texte: "Mon livre dit 50 min.",
  });

  await page.getByRole("tab", { name: "Contributions" }).click();
  await expect(page.getByText(/Vous n’avez encore rien modifié/)).toBeVisible();

  await page.unroute("**/api/participation");
  await page.route("**/api/participation", (r) =>
    r.fulfill({ json: { code: null, signalements: [] } }),
  );
  await page.reload();
  await expect(page.getByText("Aucun signalement. Merci de garder l’œil ouvert.")).toBeVisible();

  await page.unroute("**/api/participation");
  await page.route("**/api/participation", (r) => r.fulfill({ status: 503, json: {} }));
  await page.reload();
  await expect(page.locator("main").getByRole("alert")).toContainText("Le serveur ne répond pas");
});

test("la route refuse une autre origine, un corps invalide et un pot de miel rempli", async ({
  request,
}) => {
  const base = { genre: "error", cible: "page", type: "autre", jeton: "x" };
  expect((await request.post("/api/signaler", { data: base })).status()).toBe(403);
  const origine = { Origin: "http://localhost:3100" };
  expect(
    (
      await request.post("/api/signaler", { data: { ...base, type: "inconnu" }, headers: origine })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/signaler", { data: { ...base, site: "spam" }, headers: origine })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/signaler", {
        data: { ...base, cible: "<script>" },
        headers: origine,
      })
    ).status(),
  ).toBe(400);
});

test("de bout en bout : session anonyme, signalement en base, fil Discord, « Ma participation »", async ({
  page,
}) => {
  test.skip(
    !process.env.DISCORD_WEBHOOK_SIGNALEMENTS || !process.env.CRON_SECRET,
    "Base locale et faux Discord seulement en CI (DISCORD_WEBHOOK_SIGNALEMENTS, CRON_SECRET)",
  );
  await fauxTurnstile(page);
  await page.goto(`${FICHE}?genre=error&cible=temps`);
  await page.getByRole("button", { name: "Allergène ou régime" }).click();
  const marque = `essai ${Date.now()}`;
  await page.getByLabel("Ce qui serait juste").fill(`Contient des fruits à coque (${marque})`);
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByRole("heading", { name: "Merci, c’est envoyé." })).toBeVisible();
  const code =
    (await page.locator("p", { hasText: /^#[0-9A-Z]{4}-[0-9A-Z]{4}$/ }).textContent()) ?? "";
  expect(code).toMatch(/^#[0-9A-Z]{4}-[0-9A-Z]{4}$/);

  // Le fil Discord est ouvert après la réponse : on l'attend un peu.
  await expect
    .poll(async () => {
      const r = await page.request.get("http://127.0.0.1:3199/messages");
      const messages = (await r.json()) as { thread_name?: string; content?: string }[];
      return messages.find((m) => m.content?.includes(marque));
    })
    .toMatchObject({ thread_name: expect.stringContaining("[Erreur]") });

  await page.getByRole("link", { name: "Voir ma participation" }).click();
  await expect(page.getByText(`Code de suivi ${code}`)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Dal tadka · temps et portions/ }).first(),
  ).toBeVisible();

  // Pas urgent : rien ne part tout de suite, le résumé du jour le compte. Il demande sa clé.
  // Un deuxième signalement garde la même session anonyme (même code de suivi).
  await page.goto(`${FICHE}?genre=error&cible=sources`);
  await page.getByRole("button", { name: "Source", exact: true }).click();
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText(code)).toBeVisible();

  const messages = async () =>
    (await (await page.request.get("http://127.0.0.1:3199/messages")).json()) as {
      thread_name?: string;
      content?: string;
    }[];
  expect((await messages()).filter((m) => m.thread_name?.includes("Sources"))).toEqual([]);
  expect((await page.request.get("/api/taches/resume")).status()).toBe(401);
  const resume = await page.request.get("/api/taches/resume", {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET ?? ""}` },
  });
  expect(await resume.json()).toEqual({ envoye: true });
  const titres = (await messages()).map((m) => m.thread_name ?? "");
  expect(titres.some((x) => /^\[Résumé\] \d+ personnes? attend/.test(x))).toBe(true);

  // Un allergène signalé : la fiche affiche tout de suite le bandeau d'avertissement (F4).
  await expect
    .poll(async () => {
      await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
      return page.getByText("Allergène en vérification.").count();
    })
    .toBe(1);
});
