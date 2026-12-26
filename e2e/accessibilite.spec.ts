import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Audit d'accessibilité du 26/12/2026 : ce qu'axe ne sait pas voir.

test("une recette qui attend le dit partout où on la choisit", async ({ page }) => {
  await page.goto("/fr/recettes/moyen-orient/falafel");
  const enBref = page.getByRole("list", { name: "En bref" });
  await expect(enBref).toContainText("+ 12 h de repos");
  await page.goto("/fr/recettes/moyen-orient");
  const ligne = page.getByRole("listitem").filter({ hasText: "Falafels" }).first();
  await expect(ligne).toContainText("45 min + repos");
  await page.goto("/fr/recherche?q=falafels");
  await expect(page.getByRole("link", { name: /^Falafels/ })).toContainText("45 min + repos");
  // Sans attente, rien ne s'ajoute.
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await expect(enBref).not.toContainText("repos");
});

test("le repère du clavier se voit en clair et en sombre (3:1 au moins)", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/fr/lexique");
    await page.getByRole("main").getByRole("link").first().focus();
    const contraste = await page.evaluate(() => {
      const lum = (c: string) => {
        const [r, v, b] = c
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map((x) => Number(x) / 255)
          .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * v! + 0.0722 * b!;
      };
      const a = lum(getComputedStyle(document.activeElement!).outlineColor);
      const f = lum(getComputedStyle(document.body).backgroundColor);
      return (Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05);
    });
    expect(contraste, colorScheme).toBeGreaterThan(3);
  }
});

test("texte doublé : le plateau et les régions grandissent, rien n'est coupé", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr");
  const coupes = await page.evaluate(() => {
    const tailles = [...document.querySelectorAll<HTMLElement>("main *")].map(
      (e) => [e, parseFloat(getComputedStyle(e).fontSize)] as const,
    );
    for (const [e, t] of tailles) e.style.fontSize = `${2 * t}px`;
    const bas = (e: Element) => e.getBoundingClientRect().bottom;
    return [...document.querySelectorAll("main [data-nappe]")]
      .filter((n) => [...n.querySelectorAll("small, a, button")].some((e) => bas(e) > bas(n)))
      .map((n) => n.textContent);
  });
  expect(coupes).toEqual([]);
});

test("« Annuler » ne disparaît pas tant que le clavier est dessus", async ({ page }) => {
  await page.clock.install();
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Garder", exact: true }).click();
  const annuler = page.getByRole("button", { name: "Annuler" });
  await annuler.focus();
  await page.clock.runFor(30_000);
  await expect(annuler).toBeFocused();
  await annuler.blur();
  await page.mouse.move(0, 0);
  await page.clock.runFor(5_000);
  await expect(annuler).toBeHidden();
});

test("la police agrandie du navigateur est suivie, sauf si l'on choisit autre chose", async ({
  page,
}) => {
  // Même effet que le réglage du navigateur : la taille d'origine de <html>, avant le script.
  await page.route("**/fr/reglages", async (r) => {
    const reponse = await r.fetch();
    const corps = (await reponse.text()).replace(
      "<head>",
      "<head><style>html{font-size:20px}</style>",
    );
    await r.fulfill({ response: reponse, body: corps });
  });
  await page.goto("/fr/reglages");
  await expect(page.locator("html")).toHaveAttribute("data-texte", "grande");
  await expect(page.getByRole("radio", { name: "Grande", exact: true })).toBeChecked();
  await page.getByText("Normale", { exact: true }).locator("..").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-texte");
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-texte");
});

test("la fiche écrit ce qu'il fallait deviner", async ({ page }) => {
  await page.goto("/fr/recettes/moyen-orient/falafel");
  await expect(page.getByText("À commencer la veille")).toBeVisible();
  const actions = page.getByRole("group", { name: "Actions sur la recette" });
  for (const mot of ["Garder", "Partager", "Plus"])
    await expect(actions.getByText(mot, { exact: true })).toBeVisible();
  await page.goto("/fr/recettes/asie-de-l-est/kimchi");
  await expect(page.getByText("À commencer 2 jours avant")).toBeVisible();

  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await expect(page.getByText(/À commencer/)).toHaveCount(0);
  const ghee = page.getByRole("listitem").filter({ hasText: "ghee" }).first();
  await expect(ghee.getByText("Lait", { exact: true })).toBeVisible();
  await expect(ghee.getByText("Remplacer", { exact: true })).toBeVisible();
  const erreur = page.getByRole("region", { name: /Une erreur dans cette recette/ });
  await expect(erreur.getByRole("link", { name: "Proposer une modification" })).toBeVisible();
  await erreur.getByRole("link", { name: "Signaler un problème" }).click();
  await expect(page).toHaveURL(/\/fr\/signaler\/asie-du-sud\/dal-tadka$/);
});

test("sur un petit téléphone, aucune étiquette n'est cachée sur le côté", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const adresse of ["/fr", "/fr/recettes"]) {
    await page.goto(adresse);
    const cachees = await page
      .getByRole("main")
      .locator("[data-genre]:visible")
      .evaluateAll((l) => l.filter((e) => e.getBoundingClientRect().right > innerWidth).length);
    expect(cachees, adresse).toBe(0);
  }
});

test("aucun texte sous 14 px", async ({ page }) => {
  for (const adresse of [
    "/fr",
    "/fr/aide",
    "/fr/recettes",
    "/fr/recherche?q=tomate",
    "/fr/recettes/asie-du-sud/dal-tadka",
    "/fr/lexique/asa-foetida",
    "/fr/carnet",
    "/fr/confidentialite",
  ]) {
    await page.goto(adresse);
    const petits = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("body *")]
        .filter(
          (e) =>
            e.offsetWidth > 1 &&
            [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()),
        )
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13.9)
        .map((e) => e.textContent),
    );
    expect(petits, adresse).toEqual([]);
  }
});

test("la page introuvable garde le menu et mène à l'aide", async ({ page }) => {
  await page.goto("/fr/adresse-inconnue");
  await expect(page.getByRole("link", { name: "Lexique" }).filter({ visible: true })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Aide" }).click();
  await expect(page).toHaveURL(/\/fr\/aide$/);
});

test("l'aide : la taille du texte se règle, chaque entrée mène quelque part", async ({ page }) => {
  await page.goto("/fr/aide");
  await page.getByRole("radio", { name: "Grande", exact: true }).check();
  await expect(page.locator("html")).toHaveAttribute("data-texte", "grande");
  await page.reload();
  await expect(page.getByRole("radio", { name: "Grande", exact: true })).toBeChecked();
  const adresses = await page
    .getByRole("main")
    .getByRole("link")
    .evaluateAll((l) => l.map((a) => (a as HTMLAnchorElement).href));
  expect(adresses.length).toBeGreaterThan(9);
  for (const a of adresses.filter((x) => x.startsWith("http")))
    expect((await page.request.get(a)).status(), a).toBe(200);
  // Le premier lien du pied de page, partout.
  await page.goto("/en/recipes/south-asia/dal-tadka");
  await page.getByRole("contentinfo").getByRole("link", { name: "Help" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Help");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`l'aide : aucun défaut détectable (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    for (const adresse of ["/fr/aide", "/en/help"]) {
      await page.goto(adresse);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, adresse).toEqual([]);
    }
  });
}

// Connexion lente ou police du site refusée : le texte s'affiche avec celle de l'appareil, plus large.
test("texte très grand, sans la police du site : rien ne sort de l'écran", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-texte", "tres-grande"));
  await page.route(/\.woff2/, (route) => route.abort());
  await page.setViewportSize({ width: 360, height: 800 });
  for (const adresse of ["/fr", "/fr/recettes", "/fr/recettes/asie-du-sud/dal-tadka"]) {
    await page.goto(adresse);
    await page.addStyleTag({ content: '* { font-family: "DejaVu Sans", sans-serif !important }' });
    const trop = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(trop, adresse).toBeLessThanOrEqual(0);
  }
});

test("texte très grand : rien ne sort de l'écran", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wk-texte", "tres-grande"));
  for (const width of [360, 1200])
    for (const adresse of ["/fr", "/en/help", "/fr/recettes/asie-du-sud/dal-tadka"]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(adresse);
      const trop = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(trop, `${adresse} à ${width} px`).toBeLessThanOrEqual(0);
    }
});
