import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Planche F12 : rail de 600 à 1 199 px, barre dès 1 200 px ; planche F16 : menu en bas du téléphone.
const TABLETTE = { width: 834, height: 1194 };
const ORDINATEUR = { width: 1280, height: 800 };
const DAL = "/fr/recettes/asie-du-sud/dal-tadka";

const principale = (page: Page) => page.getByRole("navigation", { name: "Navigation principale" });
const menuRegions = (page: Page) => page.getByRole("navigation", { name: "Régions" });

/** Réponse fixe : ces tests portent sur le champ, pas sur la base (voir trouver.spec.ts). */
async function fausseRecherche(page: Page) {
  await page.route("**/api/recherche?*", (route) =>
    route.fulfill({
      json: [
        {
          genre: "ingredient",
          slug: "coriandre",
          titre: "Coriandre fraîche",
          sousTitre: "Herbes et épices",
          nomTrouve: "cilantro",
          total: 1,
          href: "/fr/lexique/coriandre",
        },
        {
          genre: "recette",
          slug: "guacamole",
          titre: "Guacamole",
          sousTitre: "Mexique",
          nomTrouve: null,
          total: 1,
          href: "/fr/recettes/ameriques/guacamole",
        },
      ],
    }),
  );
}

test.describe("téléphone", () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, "sur téléphone"));

  test("le menu du bas mène partout, suit la page et reste visible", async ({ page }) => {
    await page.goto("/fr");
    const menu = principale(page);
    await expect(menu.getByRole("link")).toHaveCount(5);
    await expect(menu.getByRole("button")).toHaveCount(0);
    await expect(menu.getByRole("link", { name: "Mon carnet" })).toBeInViewport({ ratio: 1 });
    await expect(menu.getByRole("link", { name: "Accueil" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // Rien de la page ne reste caché sous le menu.
    const pied = await page.getByRole("contentinfo").boundingBox();
    const bouton = await menu.getByRole("link", { name: "Avec ce que j’ai" }).boundingBox();
    expect(pied!.y + pied!.height).toBeLessThanOrEqual(bouton!.y);
    await menu.getByRole("link", { name: "Lexique" }).click();
    await expect(page).toHaveURL(/\/fr\/lexique$/);
    await menu.getByRole("link", { name: "Chercher" }).click();
    await expect(page).toHaveURL(/\/fr\/recherche$/);
    await expect(page.getByRole("searchbox")).toBeFocused();
  });

  test("sur une fiche : retour à la région, et le bouton rond ouvre le mode cuisine", async ({
    page,
  }) => {
    await page.goto(DAL);
    await principale(page).getByRole("link", { name: "Cuisiner" }).click();
    await expect(page).toHaveURL(/\/fr\/cuisiner\/asie-du-sud\/dal-tadka/);
    await expect(principale(page)).toHaveCount(0);
    await page.goto(DAL);
    await page.getByRole("banner").getByRole("link", { name: "Asie du Sud" }).click();
    await expect(page).toHaveURL(/\/fr\/recettes\/asie-du-sud$/);
  });

  test("un formulaire se ferme par sa croix, sans menu", async ({ page }) => {
    await page.goto("/fr/signaler/asie-du-sud/dal-tadka");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(principale(page)).toHaveCount(0);
  });

  test("texte très grand sur un petit écran : le menu tient et rien ne déborde", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/fr");
    await page.evaluate(() => (document.documentElement.dataset.texte = "tres-grande"));
    const menu = principale(page);
    // Les mots ne se touchent pas : chacun finit avant que le suivant commence.
    const bords = await menu.locator("a > span:last-child").evaluateAll((mots) =>
      mots
        .map((m) => m.getBoundingClientRect())
        .filter((r) => r.width > 0)
        .sort((x, y) => x.left - y.left)
        .map((r) => [r.left, r.right]),
    );
    expect(bords).toHaveLength(5);
    bords.slice(1).forEach(([gauche], i) => expect(gauche).toBeGreaterThan(bords[i]![1]!));
    const trop = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(trop).toBeLessThanOrEqual(0);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`accessibilité du menu et des en-têtes (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      for (const adresse of ["/fr", DAL, "/fr/lexique/asa-foetida", "/fr/carnet"]) {
        await page.goto(adresse);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations.map((v) => `${adresse} : ${v.id}`)).toEqual([]);
      }
    });
  }
});

test.describe("tablette", () => {
  test.use({ viewport: TABLETTE });

  test("le rail mène partout et suit la page", async ({ page }) => {
    await page.goto("/fr");
    const rail = principale(page);
    await expect(rail.getByRole("link", { name: "Accueil", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(rail.getByRole("link", { name: "Avec ce que j’ai" })).toBeVisible();
    await rail.getByRole("link", { name: "Lexique" }).click();
    await expect(page).toHaveURL(/\/fr\/lexique$/);
    await expect(rail.getByRole("link", { name: "Lexique" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("sur une fiche, le bouton du rail ouvre le mode cuisine, sans rail", async ({ page }) => {
    await page.goto(DAL);
    await principale(page).getByRole("link", { name: "Cuisiner" }).click();
    await expect(page).toHaveURL(/\/fr\/cuisiner\/asie-du-sud\/dal-tadka/);
    await expect(principale(page)).toHaveCount(0);
  });
});

test.describe("ordinateur", () => {
  test.use({ viewport: ORDINATEUR });

  test("le menu Régions s'ouvre au clavier, se ferme avec Échap et après un choix", async ({
    page,
  }) => {
    await page.goto("/fr/recettes/asie-du-sud");
    const bouton = principale(page).getByRole("button", { name: "Régions" });
    await expect(menuRegions(page)).toBeHidden();
    await bouton.focus();
    await page.keyboard.press("Enter");
    await expect(menuRegions(page).getByRole("link")).toHaveCount(8);
    await page.keyboard.press("Escape");
    await expect(menuRegions(page)).toBeHidden();
    await expect(bouton).toBeFocused();
    await bouton.click();
    await menuRegions(page)
      .getByRole("link", { name: /^Afrique/ })
      .click();
    await expect(page).toHaveURL(/\/fr\/recettes\/afrique$/);
    await expect(menuRegions(page)).toBeHidden();
  });

  test("« / » place le curseur dans la recherche, les flèches choisissent", async ({ page }) => {
    await fausseRecherche(page);
    await page.goto(DAL);
    await page.waitForLoadState("networkidle");
    const champ = page.getByRole("searchbox");
    await page.keyboard.press("/");
    await expect(champ).toBeFocused();
    await expect(champ).toHaveValue("");
    await page.keyboard.type("cilantro");
    await expect(page.getByText("« cilantro » : c’est Coriandre fraîche.")).toBeVisible();
    const premier = page.getByRole("link", { name: /Ingrédient Coriandre fraîche/ });
    await page.keyboard.press("ArrowDown");
    await expect(premier).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(premier).toHaveCount(0);
    await expect(champ).toBeFocused();
    // La flèche du bas rouvre la liste fermée, puis y descend.
    await page.keyboard.press("ArrowDown");
    await expect(premier).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/fr\/lexique\/coriandre$/);
  });

  test("Entrée lance la recherche, et la page n'a qu'un champ", async ({ page }) => {
    await page.goto("/fr");
    await page.getByRole("searchbox").fill("cilantro");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/fr\/recherche\?q=cilantro$/);
    await expect(page.getByRole("searchbox")).toHaveCount(1);
    await expect(page.getByRole("searchbox")).toHaveValue("cilantro");
  });

  test("le raccourci « / » se coupe dans les réglages (WCAG 2.1.4)", async ({ page, isMobile }) => {
    if (isMobile) {
      // Écran tactile, donc pas de clavier : le réglage ne s'affiche pas.
      await page.goto("/fr/reglages");
      await expect(page.getByText("Raccourcis clavier")).toBeHidden();
      return;
    }
    await page.goto("/fr/reglages");
    const reglage = page.getByRole("checkbox", { name: /Raccourcis clavier/ });
    await expect(reglage).toBeEnabled();
    await reglage.uncheck();
    await page.goto("/fr/lexique");
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("/");
    await expect(page.getByRole("searchbox")).not.toBeFocused();
  });

  test("page fixe : le sommaire à gauche reste à l'écran et mène aux parties", async ({ page }) => {
    await page.goto("/fr/comment-on-verifie");
    const sommaire = page.getByRole("navigation", { name: "Sommaire" });
    const texte = page.getByRole("heading", { name: "Les deux états" });
    const [s, x] = [(await sommaire.boundingBox())!, (await texte.boundingBox())!];
    expect(s.x + s.width).toBeLessThan(x.x);
    await sommaire.getByRole("link", { name: "Tout est visible" }).click();
    await expect(page.getByRole("heading", { name: "Tout est visible" })).toBeInViewport();
    await expect(sommaire.getByRole("link").first()).toBeInViewport({ ratio: 1 });
  });

  test("région : « + n » reste sur la ligne des ingrédients", async ({ page }) => {
    await page.goto("/fr/recettes/asie-du-sud");
    // Le nombre et les mots suivent le contenu : on lit la dernière étiquette avant « + n ».
    const mots = page.getByRole("region", { name: "On y cuisine avec" }).getByRole("link");
    const plus = (await page.locator("summary").boundingBox())!;
    const dernier = (await mots.last().boundingBox())!;
    expect(Math.abs(plus.y - dernier.y)).toBeLessThan(2);
    const avant = await mots.count();
    await page.locator("summary").click();
    await expect.poll(() => mots.count()).toBeGreaterThan(avant);
  });

  test("« Aller au contenu » saute la navigation", async ({ page }) => {
    await page.goto("/fr/lexique");
    await page.keyboard.press("Tab");
    const passer = page.getByRole("link", { name: "Aller au contenu" });
    await expect(passer).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("main").getByRole("link").first()).toBeFocused();
  });
});

test("rien ne déborde, de 600 à 1 920 px", async ({ page, isMobile }) => {
  test.skip(isMobile, "grands écrans");
  for (const width of [600, 834, 1199, 1200, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const adresse of ["/fr", "/en", DAL, "/fr/carnet", "/fr/confidentialite"]) {
      await page.goto(adresse);
      const trop = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(trop, `${adresse} à ${width} px`).toBeLessThanOrEqual(0);
    }
  }
});

test("impression : ni rail ni barre", async ({ page, isMobile }) => {
  test.skip(isMobile, "grands écrans");
  await page.goto(DAL);
  await page.emulateMedia({ media: "print" });
  for (const viewport of [TABLETTE, ORDINATEUR]) {
    await page.setViewportSize(viewport);
    await expect(principale(page)).toHaveCount(0);
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`accessibilité du rail, de la barre et de leurs menus (${colorScheme})`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "grands écrans");
    await fausseRecherche(page);
    await page.emulateMedia({ colorScheme });
    const sansDefaut = async (nom: string) => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map((v) => `${nom} : ${v.id}`)).toEqual([]);
    };
    for (const viewport of [TABLETTE, ORDINATEUR]) {
      await page.setViewportSize(viewport);
      for (const adresse of ["/fr", DAL, "/fr/carnet", "/fr/reglages", "/fr/regles"]) {
        await page.goto(adresse);
        await sansDefaut(`${adresse} à ${viewport.width}`);
      }
      await principale(page).getByRole("button", { name: "Régions" }).click();
      await sansDefaut(`menu Régions à ${viewport.width}`);
      await page.keyboard.press("Escape");
    }
    await page.getByRole("searchbox").fill("cilantro");
    await expect(page.getByRole("link", { name: "Voir tous les résultats" })).toBeVisible();
    await sansDefaut("suggestions");
  });
}
