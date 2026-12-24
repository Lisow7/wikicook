import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Bac à sable des relecteurs (planche du même nom) : la vraie boîte et le vrai éditeur, sans que
// rien ne parte au serveur.

async function sansViolation(page: Page, nom: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${nom}/${colorScheme} : ${v.id}`)).toEqual([]);
  }
}

test("s'entraîner : refuser, annuler, modifier, recommencer, et rien ne part", async ({
  page,
  isMobile,
}) => {
  const appels: string[] = [];
  page.on("request", (r) => {
    const { pathname } = new URL(r.url());
    if (pathname.startsWith("/api/")) appels.push(pathname);
  });
  await page.clock.install();
  await page.goto("/fr/relecture/essai");
  await expect(page.getByText(/Essai\s: rien n’est envoyé/)).toBeVisible();
  const demande = (texte: RegExp) =>
    page.getByRole(isMobile ? "heading" : "button", { name: texte });
  await expect(demande(/Camille propose un autre temps de cuisson/)).toBeVisible();
  await expect(demande(/On vous signale une quantité fausse/)).toBeVisible();
  await sansViolation(page, "boîte d'essai");

  // Refuser, puis annuler : la ligne revient.
  const ouvrir = async (texte: RegExp) => {
    if (!isMobile) await demande(texte).click();
  };
  await ouvrir(/Camille propose/);
  await page.getByRole("button", { name: "Refuser" }).click();
  const feuille = page.getByRole("dialog");
  await expect(feuille.getByText(/Camille recevrait ce message/)).toBeVisible();
  await feuille.getByRole("button", { name: /Pas de source/ }).click();
  await expect(demande(/Camille propose/)).toHaveCount(0);
  await page.getByRole("button", { name: /Annuler/ }).click();
  await expect(demande(/Camille propose/)).toBeVisible();

  // Modifier la fiche d'essai : le changement revient dans la boîte.
  await page.getByRole("button", { name: "Modifier la fiche d’essai" }).click();
  await page.getByRole("tab", { name: "Étapes" }).click();
  await page.getByRole("textbox", { name: "Étape 2" }).fill("Couvrir d’eau et ajouter {sel}.");
  await sansViolation(page, "éditeur d'essai");
  await page.getByRole("button", { name: "Envoyer l’essai…" }).click();
  await page.locator("#motif").fill("Plus court.");
  await page.getByRole("button", { name: "Envoyer l’essai", exact: true }).click();
  await expect(demande(/Vous proposez de changer une étape/)).toBeVisible();

  // Tout régler : la décision part « pour de faux » au bout des 10 secondes.
  await ouvrir(/Vous proposez/);
  await page.getByRole("button", { name: "Accepter" }).last().click();
  await expect(page.getByText(/Ce serait en ligne pour tous/).first()).toBeAttached();
  await page.clock.runFor(10_500);
  await expect(demande(/Vous proposez/)).toHaveCount(0);

  // Recommencer pendant les 10 secondes d'une décision : tout revient, et y reste.
  await ouvrir(/On vous signale/);
  await page.getByRole("button", { name: /C’est corrigé/ }).click();
  await page.getByRole("button", { name: "Recommencer" }).click();
  await page.clock.runFor(10_500);
  await expect(demande(/Camille propose/)).toBeVisible();
  await expect(demande(/On vous signale/)).toBeVisible();

  expect(appels.filter((a) => a !== "/api/erreurs")).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("wk-modifier:essai"))).toBeNull();
  await expect(page.getByRole("link", { name: "Quitter le bac à sable" }).last()).toHaveAttribute(
    "href",
    "/fr/relecture",
  );
});
