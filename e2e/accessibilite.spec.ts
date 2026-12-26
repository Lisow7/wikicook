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
