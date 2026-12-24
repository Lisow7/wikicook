import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";
import { lireFiches } from "../src/lib/contenu/lire";

// Jalon 5, historique et contributions (CA9.6, planche J5 E1, E2, E4). Serveur simulé ; la base
// (versions publiques, propositions cachées, restauration réservée) est testée par pgTAP.

const HISTORIQUE = "/fr/historique/asie-du-sud/dal-tadka";
const DAL = lireFiches(join(process.cwd(), "content", "seed")).find((f) => f.slug === "dal-tadka")!;
const V1 = "11111111-1111-4111-8111-111111111111";
const V2 = "22222222-2222-4222-8222-222222222222";

const LIGNES = [
  {
    genre: "proposition",
    id: null,
    numero: null,
    cree_le: "2026-12-17T10:00:00Z",
    auteur: null,
    importee: false,
    motif: null,
    verifiee: false,
    courante: false,
    statut: "pending",
  },
  {
    genre: "version",
    id: V2,
    numero: 2,
    cree_le: "2026-12-16T10:00:00Z",
    auteur: "Camille",
    importee: false,
    motif: "Étape 1 plus claire.",
    verifiee: false,
    courante: true,
    statut: null,
  },
  {
    genre: "version",
    id: V1,
    numero: 1,
    cree_le: "2026-12-14T10:00:00Z",
    auteur: null,
    importee: true,
    motif: "Import de la fiche d’amorçage",
    verifiee: false,
    courante: false,
    statut: null,
  },
];

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
}

async function serveur(page: Page, relecteur: boolean) {
  const v2 = structuredClone(DAL) as unknown as {
    temps: { etapes: { texte: string }[] }[];
    portions: number;
  };
  v2.temps[0]!.etapes[0]!.texte = `${v2.temps[0]!.etapes[0]!.texte} Bien rincer.`;
  v2.portions = 6;
  await page.route("**/api/fiches/historique?**", (r) => json(r, { relecteur, lignes: LIGNES }));
  await page.route("**/api/fiches/version?**", (r) =>
    json(r, { contenu: new URL(r.request().url()).searchParams.get("id") === V1 ? DAL : v2 }),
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

test("la fiche mène à l'historique : versions, proposition cachée, comparaison", async ({
  page,
}) => {
  await serveur(page, false);
  await page.goto("/fr/recettes/asie-du-sud/dal-tadka");
  await page.getByRole("button", { name: "Plus d’actions" }).click();
  await page.getByRole("link", { name: /Historique/ }).click();
  await expect(page).toHaveURL(HISTORIQUE);
  await expect(page.getByText("Dal tadka · 2 versions, 1 proposition")).toBeVisible();
  await expect(page.getByText(/Une modification attend sa relecture/)).toBeVisible();
  await expect(page.getByText("import", { exact: false }).first()).toBeVisible();
  await sansViolation(page, "historique");
  await page.getByText("Import de la fiche d’amorçage").click();
  await page.getByRole("button", { name: "Comparer avec la version actuelle" }).click();
  await expect(page.getByText("v1 → v2")).toBeVisible();
  await expect(page.locator("ins", { hasText: "Bien rincer." })).toBeVisible();
  await expect(page.locator("ins", { hasText: "6" })).toBeVisible();
  // Pas relecteur : pas de bouton « Restaurer ».
  await expect(page.getByRole("button", { name: /Restaurer/ })).toHaveCount(0);
  await sansViolation(page, "comparer");
});

test("un relecteur restaure une ancienne version, avec une raison", async ({ page }) => {
  await page.clock.install();
  await serveur(page, true);
  let envoye: Record<string, unknown> | null = null;
  await page.route("**/api/fiches/restaurer", (r) => {
    envoye = r.request().postDataJSON() as Record<string, unknown>;
    return json(r, { ok: true });
  });
  await page.goto(HISTORIQUE);
  // Depuis la comparaison, la version comparée est déjà choisie.
  await page.getByText("Import de la fiche d’amorçage").click();
  await page.getByRole("button", { name: "Comparer avec la version actuelle" }).click();
  await page.getByRole("button", { name: "Restaurer la v1" }).click();
  await expect(page.getByRole("radio", { name: /v1/ })).toBeChecked();
  await page.getByRole("button", { name: "Retour à l’historique" }).click();
  await page.getByRole("button", { name: "Restaurer une ancienne version" }).click();
  await expect(page.locator("mark", { hasText: "Bien rincer." })).toBeVisible();
  await sansViolation(page, "restaurer");
  await page.getByRole("button", { name: "Restaurer la v1" }).click();
  const feuille = page.getByRole("dialog", { name: "Restaurer la v1, parce que…" });
  await feuille.getByRole("button", { name: "Spam ou vandalisme" }).click();
  await expect(page.getByRole("status")).toHaveText("La v1 est restaurée.");
  expect(envoye).toBeNull();
  await page.mouse.move(0, 0);
  await page.clock.runFor(10_500);
  await expect(page.getByText(/C’est restauré/)).toBeVisible();
  expect(envoye).toEqual({ version: V1, motif: "Spam ou vandalisme." });
});

test("« Ma participation » : contributions, réponse du relecteur, reprendre", async ({ page }) => {
  await page.route("**/api/participation", (r) =>
    json(r, {
      code: null,
      compte: true,
      relecteur: false,
      signalements: [],
      propositions: [
        {
          id: "p1",
          region: "asie-du-sud",
          slug: "dal-tadka",
          titre: "Dal tadka",
          statut: "refused",
          motif: "Version végane.",
          reponse: "Le tadka garde du ghee : proposez une variante complète.",
          cree_le: "2026-12-16T10:00:00Z",
        },
        {
          id: "p2",
          region: "asie-du-sud",
          slug: "dal-tadka",
          titre: "Dal tadka",
          statut: "published",
          motif: "Faute à l’étape 4.",
          reponse: null,
          cree_le: "2026-12-15T10:00:00Z",
        },
      ],
    }),
  );
  await page.goto("/fr/participation");
  await page.getByRole("tab", { name: "Contributions" }).click();
  await expect(page.getByText("refusée")).toBeVisible();
  await expect(page.getByText("publiée")).toBeVisible();
  await expect(page.getByText(/Le tadka garde du ghee/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Reprendre dans l’éditeur" })).toHaveAttribute(
    "href",
    "/fr/modifier/asie-du-sud/dal-tadka",
  );
  await expect(page.getByRole("link", { name: "À faire" })).toHaveCount(0);
  await sansViolation(page, "contributions");
});

test("une panne de l'historique se rattrape", async ({ page }) => {
  let panne = true;
  await page.route("**/api/fiches/historique?**", (r) =>
    panne
      ? json(r, { erreur: "indisponible" }, 503)
      : json(r, { relecteur: false, lignes: LIGNES }),
  );
  await page.goto(HISTORIQUE);
  await expect(page.locator("main").getByRole("alert")).toContainText("ne se charge pas");
  panne = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByText("Étape 1 plus claire.")).toBeVisible();
});
