import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";
import { lireFiches } from "../src/lib/contenu/lire";

// Jalon 5, modifier une fiche (CA9.1 à CA9.4, planche J5 C et F1-F3).
// Le serveur est simulé : la vraie base (proposer, classer, relire) est testée par pgTAP.

const EDITEUR = "/fr/modifier/asie-du-sud/dal-tadka";
const DOSSIER = join(process.cwd(), "content", "seed");
const DAL = lireFiches(DOSSIER).find((f) => f.slug === "dal-tadka")!;
const RECETTE = "11111111-1111-4111-8111-111111111111";
const BASE = "22222222-2222-4222-8222-222222222222";

type Compte = { connecte: boolean; profil: boolean; regles: boolean; nouveau: boolean };
const MEMBRE: Compte = { connecte: true, profil: true, regles: true, nouveau: false };

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
}

async function serveur(page: Page, compte: Compte) {
  await page.route("**/api/fiches/edition?**", (r) =>
    json(r, { compte, recette: RECETTE, base: BASE, contenu: DAL, le: "2026-12-01", versions: 3 }),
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

async function changerAccroche(page: Page, texte: string) {
  await page.getByRole("tab", { name: "Infos" }).click();
  await page.getByLabel("Accroche").fill(texte);
}

test("la fiche mène à « Modifier » ; sans compte, on propose de se connecter", async ({ page }) => {
  await serveur(page, { connecte: false, profil: false, regles: false, nouveau: false });
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Plus d’actions" }).click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /Proposer une modification/ })
    .click();
  await expect(page).toHaveURL(EDITEUR);
  await expect(page.getByRole("heading", { name: "Modifier demande un compte" })).toBeVisible();
  const google = page.getByRole("link", { name: "Continuer avec Google" });
  await expect(google).toHaveAttribute(
    "href",
    `/api/compte/connexion?fournisseur=google&langue=fr&suite=${encodeURIComponent(EDITEUR)}`,
  );
  await expect(page.getByRole("link", { name: "Signalez-la sans compte" })).toHaveAttribute(
    "href",
    "/fr/signaler/asie-du-sud/dal-tadka",
  );
  await sansViolation(page, "connexion");
});

test("les règles s'acceptent une fois, puis l'éditeur s'ouvre sur les ingrédients", async ({
  page,
}) => {
  await serveur(page, { ...MEMBRE, regles: false });
  let accepte = false;
  await page.route("**/api/fiches/regles", (r) => {
    accepte = true;
    return json(r, { ok: true });
  });
  await page.goto(EDITEUR);
  await expect(
    page.getByRole("heading", { name: "Avant votre première modification" }),
  ).toBeVisible();
  await sansViolation(page, "regles");
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByText("Cochez la case pour commencer.")).toBeVisible();
  expect(accepte).toBe(false);
  await page.getByLabel(/J’accepte les règles/).check();
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(page.getByRole("tab", { name: "Ingrédients" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(accepte).toBe(true);
  await expect(page.getByText("Dal tadka · version 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Publier…" })).toBeDisabled();
  await sansViolation(page, "editeur");
});

test("une petite correction se publie tout de suite, avec un motif", async ({ page }) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) => json(r, { categories: [], alertes: [] }));
  let envoye: Record<string, unknown> | null = null;
  await page.route("**/api/fiches/proposer", (r) => {
    envoye = r.request().postDataJSON() as Record<string, unknown>;
    return json(r, { statut: "published" });
  });
  await page.goto(EDITEUR);
  await changerAccroche(page, "Des lentilles fondantes, relevées d’un ghee brûlant aux épices.");
  await expect(page.getByText("1 modification · brouillon gardé sur cet appareil")).toBeVisible();
  await page.getByRole("button", { name: "Publier…" }).click();
  await expect(page.getByRole("heading", { name: "Envoyer 1 modification" })).toBeVisible();
  await expect(
    page.getByText(/Petite correction\s:\selle sera publiée tout de suite/),
  ).toBeVisible();
  await expect(page.getByText(/^Infos\s:\saccroche$/)).toBeVisible();
  await sansViolation(page, "envoi");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByText(/Dites en une phrase ce qui change/)).toBeVisible();
  expect(envoye).toBeNull();
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Accroche plus courte.");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByRole("heading", { name: "C’est publié." })).toBeVisible();
  expect(envoye).toMatchObject({
    fiche: "asie-du-sud/dal-tadka",
    recette: RECETTE,
    base: BASE,
    motif: "Accroche plus courte.",
  });
  // Le brouillon est effacé une fois envoyé.
  expect(await page.evaluate(() => localStorage.getItem("wk-modifier:asie-du-sud/dal-tadka"))).toBe(
    null,
  );
});

test("une dose changée passe tout le bloc en relecture", async ({ page }) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) =>
    json(r, {
      categories: ["dosage"],
      alertes: [],
    }),
  );
  await page.route("**/api/fiches/proposer", (r) => json(r, { statut: "pending" }));
  await page.goto(EDITEUR);
  await page.getByRole("button", { name: "Modifier sel" }).click();
  const feuille = page.getByRole("dialog");
  await feuille.getByLabel("Quantité").fill("abc");
  await feuille.getByRole("button", { name: "Garder" }).click();
  await expect(feuille.getByText("Écrivez un nombre, par exemple 1,5.")).toBeVisible();
  await feuille.getByLabel("Quantité").fill("1,5");
  await feuille.getByRole("button", { name: "Garder" }).click();
  await expect(feuille).toBeHidden();
  await expect(page.getByText("modifié")).toBeVisible();
  await page.getByRole("button", { name: "Publier…" }).click();
  await expect(
    page.getByText(/Tout attendra la relecture, car la modification touche\s:\sune dose/),
  ).toBeVisible();
  await expect(
    page.getByText("Tant que ce n’est pas relu, la recette publique ne change pas."),
  ).toBeVisible();
  let choix: unknown = null;
  await page.route("**/api/compte/avis", (r) => {
    if (r.request().method() === "GET")
      return json(r, { email: "a@exemple.fr", signalement: false, modifications: false });
    choix = r.request().postDataJSON();
    return json(r, { signalement: false, modifications: true });
  });
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Un peu plus de sel pour 4.");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Envoyé en relecture." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Voir ma participation" })).toBeVisible();
  // La réponse par e-mail : jamais cochée d'avance, enregistrée tout de suite.
  const prevenir = page.getByRole("checkbox", { name: /Prévenez-moi par e-mail/ });
  await expect(prevenir).not.toBeChecked();
  await prevenir.check();
  await expect(page.getByText("C’est noté. Vous pouvez changer d’avis")).toBeVisible();
  expect(choix).toEqual({ modifications: true });
  await sansViolation(page, "envoyé en relecture");
});

test("la fiche a changé entre-temps : rien n'est écrasé sans choix", async ({ page }) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) => json(r, { categories: [], alertes: [] }));
  const leur = { ...DAL, accroche: "Une autre accroche, publiée entre-temps.", portions: 6 };
  let envois = 0;
  await page.route("**/api/fiches/proposer", (r) => {
    envois += 1;
    if (envois === 1)
      return json(
        r,
        {
          erreur: "conflit",
          actuelle: {
            recette: RECETTE,
            base: "33333333-3333-4333-8333-333333333333",
            contenu: leur,
            versions: 4,
          },
        },
        409,
      );
    return json(r, { statut: "published" });
  });
  await page.goto(EDITEUR);
  await changerAccroche(page, "Mon accroche à moi, plus courte.");
  await page.getByLabel("Personnes").fill("4");
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Accroche plus courte.");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "La recette a changé pendant que vous écriviez." }),
  ).toBeVisible();
  await sansViolation(page, "conflit");
  await page.getByRole("button", { name: "Continuer avec ces choix" }).click();
  await expect(page.getByText("Choisissez une version pour chaque élément.")).toBeVisible();
  await page.getByRole("radio", { name: /La vôtre\s:\sMon accroche à moi/ }).check();
  await page.getByRole("button", { name: "Continuer avec ces choix" }).click();
  // Retour à l'éditeur sur la nouvelle version, avec l'accroche choisie et les 6 personnes de l'autre.
  await expect(page.getByText("Dal tadka · version 4")).toBeVisible();
  await page.getByRole("tab", { name: "Infos" }).click();
  await expect(page.getByLabel("Accroche")).toHaveValue("Mon accroche à moi, plus courte.");
  await expect(page.getByLabel("Personnes")).toHaveValue("6");
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByRole("heading", { name: "C’est publié." })).toBeVisible();
});

test("hors connexion, rien ne part et le brouillon reste sur le téléphone", async ({
  page,
  context,
}) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) => json(r, { categories: [], alertes: [] }));
  await page.goto(EDITEUR);
  await changerAccroche(page, "Brouillon à garder.");
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Essai hors connexion.");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByText(/Pas envoyé\s:\svous êtes hors connexion/)).toBeVisible();
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByText(/Brouillon retrouvé du/)).toBeVisible();
  await page.getByRole("button", { name: "Reprendre" }).click();
  await page.getByRole("tab", { name: "Infos" }).click();
  await expect(page.getByLabel("Accroche")).toHaveValue("Brouillon à garder.");
});

test("une fiche impossible à lire montre une erreur claire", async ({ page }) => {
  await page.route("**/api/fiches/edition?**", (r) =>
    json(r, { compte: MEMBRE, erreur: "introuvable" }, 404),
  );
  await page.goto(EDITEUR);
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    "Cette recette ne peut pas encore être modifiée depuis le site.",
  );
  await expect(page.getByRole("link", { name: "Voir la recette" })).toBeVisible();
});

test("une base en panne n'est pas prise pour une absence de compte", async ({ page }) => {
  await page.route("**/api/fiches/edition?**", (r) => json(r, { erreur: "indisponible" }, 503));
  await page.goto(EDITEUR);
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Modifier demande un compte" })).toHaveCount(0);
});

test("un ingrédient remplacé perd son ancien lien, et les étapes suivent", async ({ page }) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) => json(r, { categories: [], alertes: [] }));
  let envoye: { contenu: typeof DAL } | null = null;
  await page.route("**/api/fiches/proposer", (r) => {
    envoye = r.request().postDataJSON() as { contenu: typeof DAL };
    return json(r, { statut: "pending" });
  });
  await page.goto(EDITEUR);
  await page.getByRole("button", { name: "Modifier sel" }).click();
  const feuille = page.getByRole("dialog");
  await expect(feuille.getByLabel("Relié au lexique")).not.toHaveValue("");
  await feuille.getByLabel("Nom affiché").fill("sauce de poisson maison");
  await feuille.getByLabel("Relié au lexique").fill("");
  await feuille.getByRole("button", { name: "Garder" }).click();
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Autre façon de saler.");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Envoyé en relecture." })).toBeVisible();
  const contenu = envoye!.contenu;
  const change = contenu.ingredients
    .flatMap((g) => g.liste)
    .find((i) => i.nom === "sauce de poisson maison")!;
  // Le lexique retrouve un ingrédient par son lien, sinon par son identifiant : les deux changent.
  expect(change.id).not.toBe("sel");
  expect(change.lexique).toBeUndefined();
  const etapes = JSON.stringify(contenu.temps);
  expect(etapes).not.toContain("{sel}");
  expect(etapes).toContain(`{${change.id}}`);
});

test("deux brouillons : écrire sans répondre au bandeau ne perd ni l'un ni l'autre", async ({
  page,
}) => {
  await serveur(page, MEMBRE);
  await page.goto(EDITEUR);
  await changerAccroche(page, "Premier brouillon.");
  await expect(page.getByText(/brouillon gardé sur cet appareil/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Brouillon retrouvé du/)).toBeVisible();
  await changerAccroche(page, "Second brouillon.");
  await expect(page.getByText(/brouillon gardé sur cet appareil/)).toBeVisible();
  await page.reload();
  const accroche = page.getByLabel("Accroche");
  await page.getByRole("button", { name: "Reprendre" }).click();
  await page.getByRole("tab", { name: "Infos" }).click();
  await expect(accroche).toHaveValue("Second brouillon.");
  // Le premier attend toujours : le reprendre met le second de côté, sans le jeter.
  await page.getByRole("button", { name: "Reprendre" }).click();
  await expect(accroche).toHaveValue("Premier brouillon.");
  await page.getByRole("button", { name: "Reprendre" }).click();
  await expect(accroche).toHaveValue("Second brouillon.");
});

test("une étape retirée par quelqu'un d'autre : on choisit la liste entière", async ({ page }) => {
  await serveur(page, MEMBRE);
  await page.route("**/api/fiches/apercu", (r) => json(r, { categories: [], alertes: [] }));
  const leur = structuredClone(DAL);
  leur.temps[0]!.etapes.pop();
  const envois: { contenu: typeof DAL }[] = [];
  await page.route("**/api/fiches/proposer", (r) => {
    envois.push(r.request().postDataJSON() as { contenu: typeof DAL });
    if (envois.length > 1) return json(r, { statut: "pending" });
    const actuelle = {
      recette: RECETTE,
      base: "33333333-3333-4333-8333-333333333333",
      contenu: leur,
      versions: 4,
    };
    return json(r, { erreur: "conflit", actuelle }, 409);
  });
  await page.goto(EDITEUR);
  await page.getByRole("tab", { name: "Étapes" }).click();
  await page
    .getByRole("textbox", { name: "Étape 1", exact: true })
    .fill("Rincer longuement {toor-dal}.");
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByLabel("Pourquoi ? (obligatoire)").fill("Étape plus claire.");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByText("Toutes les étapes").first()).toBeVisible();
  await sansViolation(page, "conflit d'étapes");
  await page.getByRole("radio", { name: /La vôtre/ }).check();
  await page.getByRole("button", { name: "Continuer avec ces choix" }).click();
  await page.getByRole("button", { name: "Publier…" }).click();
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Envoyé en relecture." })).toBeVisible();
  // Jamais un mélange des deux listes : exactement la nôtre.
  expect(envois[1]!.contenu.temps).toEqual(envois[0]!.contenu.temps);
});
