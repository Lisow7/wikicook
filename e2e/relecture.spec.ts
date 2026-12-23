import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// Jalon 5, relire (CA9.4, CA10.3, planche J5 D1-D4). Le serveur est simulé : les droits et les
// décisions en base sont testés par pgTAP (relecture.test.sql, contribuer.test.sql).

const RELECTURE = "/fr/relecture";

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
}

const PROPOSITIONS = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    recette: "r1",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    auteur: "Camille",
    auteur_n: 3,
    motif: "Version végane, l’huile marche aussi bien.",
    categories: ["securite", "allergenes"],
    alertes: [{ code: "allergene_retire", detail: "lait" }],
    urgence: 1,
    statut: "pending",
    cree_le: "2026-12-17T09:00:00Z",
    a_jour: true,
    a_moi: false,
    changements: [
      {
        cle: "ingredient:ghee-masala",
        genre: "ingredient",
        avant: { id: "ghee-masala", nom: "ghee", quantite: 1, unite: "c_soupe" },
        apres: { id: "ghee-masala", nom: "huile neutre", quantite: 1, unite: "c_soupe" },
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    recette: "r1",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    auteur: "Sam",
    auteur_n: 1,
    motif: "Cuisson plus courte à l’autocuiseur.",
    categories: ["cuisson"],
    alertes: [],
    urgence: 2,
    statut: "pending",
    cree_le: "2026-12-16T09:00:00Z",
    a_jour: true,
    a_moi: false,
    changements: [{ cle: "info:cuisson_min", genre: "info", avant: 40, apres: 25 }],
  },
];

const SIGNALEMENTS = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    numero: 412,
    code: "#K7F3-92QD",
    genre: "error",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    cible: "ingredient:ghee-tadka",
    type: "allergene",
    ecrit: null,
    juste: "Contient du lait",
    comment: ["cuisine"],
    explication: null,
    nom: null,
    email: null,
    bandeau: true,
    statut: "received",
    reponse: null,
    cree_le: "2026-12-17T08:00:00Z",
  },
];

async function serveur(page: Page, file: Record<string, unknown>) {
  await page.route("**/api/relecture", (r) => json(r, file));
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

test("un membre ou un visiteur ne voit pas la file", async ({ page }) => {
  await page.route("**/api/relecture", (r) => json(r, { erreur: "role" }, 403));
  await page.goto(RELECTURE);
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    "Cet espace est réservé aux relecteurs.",
  );
  await page.unroute("**/api/relecture");
  await page.route("**/api/relecture", (r) => json(r, { erreur: "connexion" }, 401));
  await page.reload();
  await expect(page.getByRole("main").getByRole("link", { name: "Se connecter" })).toBeVisible();
});

test("la file : urgent d'abord, signalements à part", async ({ page, isMobile }) => {
  await serveur(page, {
    propositions: PROPOSITIONS,
    signalements: SIGNALEMENTS,
    bilan: { validees: 0, demandes: 0, refusees: 0 },
  });
  await page.goto(RELECTURE);
  if (isMobile) {
    await expect(page.getByRole("button", { name: "Commencer par l’urgent" })).toBeVisible();
  } else {
    // Dès 900 px : la file à gauche, sa première ligne déjà ouverte à droite (planche F12, E2).
    await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();
    await expect(page.locator('main button[aria-current="true"]')).toContainText("Dal tadka");
  }
  await expect(page.getByRole("heading", { name: /^Urgent\s:\ssécurité/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Cuisson et dosages/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Signalements/ })).toBeVisible();
  await expect(page.getByText(/Allergène retiré\s:\slait/).first()).toBeVisible();
  await sansViolation(page, "file");
});

test("valider puis refuser avec un motif : la file avance", async ({ page, isMobile }) => {
  await serveur(page, { propositions: PROPOSITIONS, signalements: [], bilan: null });
  const decisions: Record<string, unknown>[] = [];
  await page.route("**/api/relecture/proposition", (r) => {
    decisions.push(r.request().postDataJSON() as Record<string, unknown>);
    return json(r, { ok: true });
  });
  await page.goto(RELECTURE);
  if (isMobile) await page.getByRole("button", { name: "Commencer par l’urgent" }).click();
  await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();
  await expect(page.getByText(/^Camille · .* modification/)).toBeVisible();
  await expect(page.getByText(/3e modification de ce compte/)).toBeVisible();
  await expect(page.getByText("1 c. à soupe huile neutre")).toBeVisible();
  await sansViolation(page, "proposition");
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page.getByText("2 sur 2")).toBeHidden();
  await expect(page.getByText("1 sur 1")).toBeVisible();
  expect(decisions[0]).toEqual({ id: PROPOSITIONS[0]!.id, decision: "validated" });

  await page.getByRole("button", { name: "Refuser" }).click();
  const feuille = page.getByRole("dialog");
  await feuille.getByRole("button", { name: "Refuser avec ce motif" }).click();
  await expect(feuille.getByText(/Écrivez un message à l’auteur/)).toBeVisible();
  await feuille.getByText("Risque pour la santé").click();
  await expect(feuille.getByLabel(/Message à l’auteur/)).toHaveValue(/risque pour la santé/);
  await sansViolation(page, "pourquoi");
  await feuille.getByRole("button", { name: "Refuser avec ce motif" }).click();
  expect(decisions[1]).toMatchObject({ id: PROPOSITIONS[1]!.id, decision: "refused" });
  await expect(page.getByRole("heading", { name: "Tout est relu." })).toBeVisible();
});

test("traiter un signalement d'allergène : statut, réponse, bandeau", async ({ page }) => {
  await serveur(page, { propositions: [], signalements: SIGNALEMENTS, bilan: null });
  let envoye: Record<string, unknown> | null = null;
  await page.route("**/api/relecture/signalement", (r) => {
    envoye = r.request().postDataJSON() as Record<string, unknown>;
    return json(r, { ok: true });
  });
  await page.goto(RELECTURE);
  await page.getByRole("button", { name: /Dal tadka · ingrédient ghee tadka/ }).click();
  await expect(page.getByText(/^Juste\s:\s« Contient du lait »/)).toBeVisible();
  await expect(page.getByLabel(/Bandeau « Allergène en vérification »/)).toBeChecked();
  await sansViolation(page, "signalement");
  await page.getByRole("radio", { name: "Refusé" }).check();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText(/Écrivez une réponse/)).toBeVisible();
  expect(envoye).toBeNull();
  await page.getByRole("radio", { name: "Corrigé" }).check();
  await page
    .getByLabel("Réponse à la personne")
    .fill("Merci, la fiche indique maintenant le lait.");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("heading", { name: "Tout est relu." })).toBeVisible();
  expect(envoye).toEqual({
    id: SIGNALEMENTS[0]!.id,
    statut: "fixed",
    reponse: "Merci, la fiche indique maintenant le lait.",
  });
});

test("au clavier : J et K changent de ligne, V, D et R préparent la décision", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "clavier d'ordinateur");
  await serveur(page, { propositions: PROPOSITIONS, signalements: SIGNALEMENTS, bilan: null });
  let envois = 0;
  await page.route("**/api/relecture/proposition", (r) => {
    envois += 1;
    return json(r, { ok: true });
  });
  await page.goto(RELECTURE);
  await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();
  await page.keyboard.press("j");
  await expect(page.getByText("2 sur 2")).toBeVisible();
  await page.keyboard.press("j");
  await expect(page.getByText(/Signalement n° 0412/)).toBeVisible();
  // Dernière ligne : J ne fait rien, et V ne vise pas un signalement.
  await page.keyboard.press("j");
  await page.keyboard.press("v");
  await expect(page.getByText(/Signalement n° 0412/)).toBeVisible();
  // Dans un champ, une lettre reste une lettre.
  const reponse = page.getByLabel("Réponse à la personne");
  await reponse.fill("");
  await reponse.press("k");
  await expect(reponse).toHaveValue("k");
  await page.getByRole("heading", { level: 2 }).focus();
  await page.keyboard.press("k");
  await page.keyboard.press("k");
  await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();

  await page.keyboard.press("d");
  const feuille = page.getByRole("dialog");
  await expect(feuille.getByRole("radio", { name: "Demander une précision" })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(feuille).toBeHidden();
  await page.keyboard.press("r");
  await expect(feuille.getByRole("radio", { name: "Refuser" })).toBeChecked();
  await page.keyboard.press("Escape");

  // Une seule touche ne publie jamais : V vise le bouton, Entrée confirme.
  await page.keyboard.press("v");
  await expect(page.getByRole("button", { name: "Valider" })).toBeFocused();
  expect(envois).toBe(0);
  await page.keyboard.press("Enter");
  await expect(page.getByText("1 sur 1")).toBeVisible();
  expect(envois).toBe(1);
});

test("les touches de relecture se coupent dans les réglages (WCAG 2.1.4)", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "clavier d'ordinateur");
  await page.addInitScript(() => localStorage.setItem("wk-raccourcis", "non"));
  await serveur(page, { propositions: PROPOSITIONS, signalements: [], bilan: null });
  await page.goto(RELECTURE);
  await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();
  await page.keyboard.press("j");
  await expect(page.getByText("1 sur 2 · urgent")).toBeVisible();
  await expect(page.locator("main kbd")).toHaveCount(0);
});

test("tout est relu, et la panne se rattrape", async ({ page }) => {
  let panne = true;
  await page.route("**/api/relecture", (r) =>
    panne
      ? json(r, { erreur: "indisponible" }, 503)
      : json(r, {
          propositions: [],
          signalements: [],
          bilan: { validees: 3, demandes: 1, refusees: 0 },
        }),
  );
  await page.goto(RELECTURE);
  await expect(page.locator("main").getByRole("alert")).toContainText("La file ne se charge pas");
  panne = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByRole("heading", { name: "Tout est relu." })).toBeVisible();
  await expect(page.getByText("validées")).toBeVisible();
  await sansViolation(page, "vide");
});

// Fiches à vérifier (planche « Fiches à vérifier », A-D). Droits et vérification en base :
// fiches_a_verifier.test.sql.
const FICHES = [
  {
    recette: "r2",
    version: "33333333-3333-4333-8333-333333333333",
    region: "asie-de-l-est",
    slug: "oyakodon",
    titre: "Oyakodon",
    numero: 3,
    sources: 2,
    depuis: "2026-12-17T09:00:00Z",
    a_moi: false,
  },
  {
    recette: "r3",
    version: "44444444-4444-4444-8444-444444444444",
    region: "afrique",
    slug: "mafe",
    titre: "Mafé",
    numero: 1,
    sources: 2,
    depuis: "2026-12-17T10:00:00Z",
    a_moi: false,
  },
];

async function fiches(page: Page, liste: unknown[], post?: (corps: unknown) => number) {
  await serveur(page, { propositions: [], signalements: [], bilan: null });
  await page.route("**/api/relecture/fiches", (r) => {
    if (r.request().method() === "GET") return json(r, { fiches: liste });
    const statut = post ? post(r.request().postDataJSON()) : 200;
    return json(r, statut === 200 ? { ok: true } : { erreur: "conflit" }, statut);
  });
  await page.goto(RELECTURE);
  await page.getByRole("tab", { name: /Fiches à vérifier/ }).click();
}

test("fiches à vérifier : 4 points, puis marquer comme vérifiée", async ({ page }) => {
  let envoye: unknown = null;
  await fiches(page, FICHES, (c) => {
    envoye = c;
    return 200;
  });
  await expect(page.getByRole("tab", { name: /Fiches à vérifier/ })).toContainText("2");
  await expect(page.getByRole("button", { name: /Oyakodon/ })).toBeVisible();
  await sansViolation(page, "fiches-liste");

  await page.getByRole("button", { name: /Oyakodon/ }).click();
  await expect(page.getByRole("heading", { name: "Oyakodon" })).toBeFocused();
  await expect(page.getByText("Asie de l’Est · version 3 · 2 sources")).toBeVisible();
  const marquer = page.getByRole("button", { name: "Marquer comme vérifiée" });
  await expect(marquer).toHaveAttribute("aria-disabled", "true");
  // aria-disabled : le bouton reste lisible et atteignable au clavier, mais ne fait rien.
  await marquer.click({ force: true });
  expect(envoye).toBeNull();
  for (const point of [
    "Les sources sont croisées et citées",
    "Doses, temps et nombre de personnes sont cohérents",
    "Cuissons et conseils de sécurité sont justes",
    "Les allergènes affichés sont vrais",
  ]) {
    await page.getByLabel(point).check();
  }
  await expect(marquer).toHaveAttribute("aria-disabled", "false");
  await sansViolation(page, "fiches-une");
  await marquer.click();
  await expect(page.getByText("Fiche vérifiée", { exact: true })).toBeVisible();
  expect(envoye).toEqual({ version: FICHES[0]!.version });
  await expect(page.getByRole("button", { name: /Fiche suivante\s:\sMafé/ })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Fiches à vérifier/ })).toContainText("1");
  await sansViolation(page, "fiches-faite");
});

test("fiches à vérifier : annuler restaure la version d'avant", async ({ page }) => {
  let restaure: unknown = null;
  await page.route("**/api/fiches/restaurer", (r) => {
    restaure = r.request().postDataJSON();
    return json(r, { ok: true });
  });
  await fiches(page, FICHES);
  await page.getByRole("button", { name: /Oyakodon/ }).click();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Marquer comme vérifiée" }).click();
  await page.getByRole("button", { name: "Annuler (restaurer la version 3)" }).click();
  await expect(page.getByRole("status").filter({ hasText: "annulée" })).toHaveCount(1);
  expect(restaure).toEqual({ version: FICHES[0]!.version, motif: "Vérification annulée" });
});

test("fiches à vérifier : sa propre version et une fiche qui a changé", async ({ page }) => {
  await fiches(page, [{ ...FICHES[0]!, a_moi: true }, FICHES[1]!], () => 409);
  await page.getByRole("button", { name: /Oyakodon/ }).click();
  await expect(page.getByText(/Cette version est la vôtre/)).toBeVisible();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await expect(page.getByRole("button", { name: "Marquer comme vérifiée" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("button", { name: "Passer" }).click();
  await expect(page.getByRole("heading", { name: "Mafé" })).toBeVisible();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Marquer comme vérifiée" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("La fiche a changé");
});
