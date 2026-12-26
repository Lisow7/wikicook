import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// « Garder la main » (planche du même nom). Le serveur est simulé : les droits, la pause et les
// suspensions sont testés en base par pgTAP (gestion.test.sql).

const COMPTE = "11111111-1111-4111-8111-111111111111";
const VERSION = "22222222-2222-4222-8222-222222222222";
const MESURE = "33333333-3333-4333-8333-333333333333";

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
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

const VUES: Record<string, unknown> = {
  resume: { contributions: "open", annonce: null, suspendus: 1, recettes: 1, versions: 0 },
  comptes: [
    {
      id: COMPTE,
      pseudo: "Karim",
      cree_le: "2026-12-01T09:00:00Z",
      suspendu: false,
      fin: null,
      averti_le: "2026-12-20T09:00:00Z",
    },
  ],
  compte: {
    id: COMPTE,
    pseudo: "Karim",
    role: "member",
    langue: "fr",
    cree_le: "2026-12-01T09:00:00Z",
    modifications: 4,
    refusees: 2,
    refusees_depuis: "2026-12-10T09:00:00Z",
    refusees_jusqu_au: "2026-12-18T09:00:00Z",
    en_attente: 1,
    suspendu: false,
    mesures: [],
  },
  retires: [
    {
      genre: "recette",
      id: VERSION,
      region: "asie-du-sud",
      slug: "dal-tadka",
      titre: "Dal tadka",
      numero: null,
      motif: "copie",
      le: "2026-12-20T09:00:00Z",
    },
  ],
  journal: [],
};

/** L'administrateur : ce que la page lit, et les gestes qu'elle envoie. */
async function administrateur(page: Page) {
  const gestes: unknown[] = [];
  await page.route(/\/api\/relecture\/gestion/, (r) => {
    if (r.request().method() === "GET")
      return json(r, VUES[new URL(r.request().url()).searchParams.get("vue") ?? ""] ?? null);
    gestes.push(r.request().postDataJSON());
    return json(r, { ok: true });
  });
  return gestes;
}

test("gestion : mettre en pause, et chaque page est accessible", async ({ page }) => {
  const gestes = await administrateur(page);
  await page.goto("/fr/relecture/gestion?vue=contributions");
  await expect(page.getByRole("radio", { name: /Ouvertes/ })).toBeChecked();
  await sansViolation(page, "contributions");
  await page.clock.install();
  await page.getByText("En pause", { exact: true }).last().click();
  await expect(page.getByRole("button", { name: /Annuler/ })).toBeVisible();
  // La souris sur le message retient le compte à rebours.
  await page.mouse.move(0, 0);
  await page.clock.runFor(10_500);
  await expect.poll(() => gestes).toEqual([{ action: "contributions", etat: "paused" }]);
  await page.clock.resume();
  for (const vue of ["annonce", "comptes", "retires", "journal"]) {
    await page.goto(`/fr/relecture/gestion?vue=${vue}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gestion");
    await sansViolation(page, vue);
  }
});

test("gestion : la lettre de suspension se lit avant de partir", async ({ page }) => {
  const gestes = await administrateur(page);
  await page.goto(`/fr/relecture/gestion?vue=suspendre&id=${COMPTE}`);
  await page.getByText("Publicité ou spam").click();
  await page.getByRole("radio", { name: "30 jours" }).check();
  await expect(
    page.getByText(/ne peut plus contribuer jusqu’au \d+ \S+ \d{4}, car de la publicité/),
  ).toBeVisible();
  await sansViolation(page, "suspendre");
  await page.clock.install();
  await page.getByRole("button", { name: "Suspendre 30 jours" }).click();
  expect(gestes).toEqual([]);
  await expect(page.getByRole("button", { name: /Annuler/ })).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.runFor(10_500);
  await expect
    .poll(() => gestes)
    .toEqual([expect.objectContaining({ action: "suspendre", compte: COMPTE, jours: 30 })]);
});

test("historique : une version masquée dit pourquoi, et ne s'ouvre plus", async ({ page }) => {
  const version = (numero: number, plus: object = {}) => ({
    genre: "version",
    id: VERSION.replace(/2$/, String(numero)),
    numero,
    cree_le: "2026-12-16T10:00:00Z",
    auteur: "Camille",
    importee: false,
    motif: `Changement ${numero}`,
    verifiee: false,
    courante: false,
    statut: null,
    masquee: null,
    ...plus,
  });
  await page.route("**/api/fiches/historique?**", (r) =>
    json(r, {
      relecteur: true,
      admin: true,
      lignes: [version(3, { courante: true }), version(2, { masquee: "donnees" }), version(1)],
    }),
  );
  await page.route(/\/api\/relecture\/gestion/, (r) =>
    json(r, {
      recette: MESURE,
      titre: "Dal tadka",
      retiree: false,
      version: VERSION,
      numero: 3,
      en_ligne: true,
      masquable: true,
      auteur: COMPTE,
      pseudo: "Camille",
    }),
  );
  await page.goto("/fr/historique/asie-du-sud/dal-tadka");
  await expect(
    page.getByText(/Masquée par un relecteur\. Motif.: données personnelles\./),
  ).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(2);
  await page.getByText("Changement 3").click();
  // La précédente est la v1 : la v2 ne se compare plus.
  const lues: string[] = [];
  await page.route("**/api/fiches/version?**", (r) => {
    lues.push(new URL(r.request().url()).searchParams.get("id")!.slice(-1));
    return json(r, { contenu: { titre: "Dal tadka" } });
  });
  await page.getByRole("button", { name: "Agir sur la v3" }).click();
  await expect(page.getByRole("dialog").getByText("Masquer cette version")).toBeVisible();
  await sansViolation(page, "agir");
  await page.getByRole("dialog").getByRole("button", { name: "Retour" }).click();
  await page.getByRole("button", { name: "Comparer avec la précédente" }).click();
  await expect.poll(() => lues.sort()).toEqual(["1", "3"]);
});

const EDITION = {
  compte: { connecte: true, profil: true, regles: true, nouveau: false },
  recette: MESURE,
  base: VERSION,
  versions: 2,
  contenu: { titre: "Dal tadka", accroche: "Avant.", ingredients: [], temps: [], sources: [] },
};

test("éditeur en pause : le texte écrit se montre, et signaler reste ouvert", async ({ page }) => {
  await page.route("**/api/fiches/edition?**", (r) =>
    json(r, { ...EDITION, ferme: { pourquoi: "pause", fin: null } }),
  );
  await page.addInitScript(
    ([contenu, base]) =>
      localStorage.setItem(
        "wk-modifier:asie-du-sud/dal-tadka",
        JSON.stringify({
          base,
          depart: contenu,
          contenu: { ...(contenu as object), accroche: "Après." },
          motif: "",
          le: Date.now(),
        }),
      ),
    [EDITION.contenu, EDITION.base] as const,
  );
  await page.goto("/fr/modifier/asie-du-sud/dal-tadka");
  await expect(
    page.getByRole("heading", { name: "Les contributions sont en pause." }),
  ).toBeFocused();
  await expect(page.getByText("Avant. → Après.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Signaler une erreur" })).toHaveAttribute(
    "href",
    "/fr/signaler/asie-du-sud/dal-tadka",
  );
  await sansViolation(page, "éditeur en pause");
});

test("éditeur, compte suspendu : la date de fin et le chemin vers la raison", async ({ page }) => {
  await page.route("**/api/fiches/edition?**", (r) =>
    json(r, { ...EDITION, ferme: { pourquoi: "suspendu", fin: "2027-02-13T10:00:00Z" } }),
  );
  await page.goto("/fr/modifier/asie-du-sud/dal-tadka");
  await expect(page.getByText(/contribuer après le 13 février 2027/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Voir ma participation" })).toBeVisible();
});

const mesure = (plus: object) => ({
  id: MESURE,
  genre: "warning",
  motif: null,
  message: null,
  region: null,
  slug: null,
  titre: null,
  numero: null,
  le: "2026-12-20T10:00:00Z",
  fin: null,
  levee_le: null,
  lue: false,
  contestation: null,
  contestable: true,
  contestable_jusqu_au: "2027-06-18T10:00:00Z",
  reponse: null,
  repondu_le: null,
  ...plus,
});

test("ma participation : la suspension d'abord, la contester, ranger l'avertissement", async ({
  page,
}) => {
  const envois: unknown[] = [];
  await page.route(/\/api\/participation(\?|$)/, (r) =>
    json(r, {
      code: null,
      compte: true,
      relecteur: false,
      propositions: [],
      demandes: [],
      signalements: [],
      mesures: [
        mesure({ id: VERSION, message: "Merci de ne pas publier de numéro de téléphone." }),
        mesure({ genre: "suspension", motif: "publicite", fin: "2099-02-13T10:00:00Z" }),
      ],
    }),
  );
  await page.route("**/api/participation/*", (r) => {
    envois.push(r.request().postDataJSON());
    return json(r, { ok: true });
  });
  await page.goto("/fr/participation");
  const cadres = page.locator("section:has(> h2)");
  await expect(cadres.first()).toContainText("Vous ne pouvez plus contribuer jusqu’au");
  await expect(cadres.first()).toContainText("lire, cuisiner et garder votre carnet");
  await sansViolation(page, "ma participation");
  await cadres.first().getByRole("button", { name: "Contester" }).click();
  await page.getByLabel(/Pourquoi est-ce une erreur/).fill("C’est mon oncle.");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(cadres.first()).toContainText("C’est envoyé.");
  await page.getByRole("button", { name: "J’ai compris" }).click();
  await expect(page.getByText("1 décision passée")).toBeFocused();
  expect(envois).toEqual([
    { genre: "mesure", id: MESURE, texte: "C’est mon oncle." },
    { id: VERSION },
  ]);
});

test("mon compte : après un nom changé, en choisir un autre", async ({ page }) => {
  let renomme: unknown = mesure({ genre: "rename" });
  await page.route("**/api/compte/resume", (r) =>
    json(r, {
      nom: renomme ? "Contributeur 4127" : "Karim B",
      creeLe: "2026-10-04T10:00:00Z",
      email: "karim@exemple.test",
      emails: 0,
      seulAdmin: false,
      chiffres: null,
      renomme,
      connexions: [],
    }),
  );
  await page.route("**/api/compte/nom", (r) => {
    renomme = null;
    return json(r, { nom: "Karim B" });
  });
  await page.goto("/fr/compte");
  const cadre = page.getByRole("region", { name: "Votre nom a été changé." });
  await expect(cadre).toBeVisible();
  await sansViolation(page, "nom changé");
  await cadre.getByRole("textbox").fill("Karim B");
  await cadre.getByRole("button", { name: "Enregistrer" }).click();
  await expect(cadre).toBeHidden();
  await expect(page.getByRole("heading", { name: "Karim B" })).toBeVisible();
});
