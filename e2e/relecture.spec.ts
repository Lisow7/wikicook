import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Route } from "@playwright/test";

// La boîte « À faire » (CA9.4, CA10.3, planche du même nom). Le serveur est simulé : les droits et
// les décisions en base sont testés par pgTAP (relecture, contribuer, publiees_sans_relecture).

const RELECTURE = "/fr/relecture";
const V_AVANT = "66666666-6666-4666-8666-666666666666";

function json(route: Route, corps: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(corps) });
}

const PROPOSITIONS = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    auteur: "Camille",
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
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    auteur: "Sam",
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
    cree_le: "2026-12-17T08:00:00Z",
  },
];

const FICHES = [
  ["33333333-3333-4333-8333-333333333331", "asie-du-sud", "dal-tadka", "Dal tadka", 4],
  ["33333333-3333-4333-8333-333333333332", "afrique", "mafe", "Mafé", 1],
  ["33333333-3333-4333-8333-333333333333", "asie-de-l-est", "oyakodon", "Oyakodon", 1],
  ["33333333-3333-4333-8333-333333333334", "europe", "ratatouille", "Ratatouille", 1],
].map(([version, region, slug, titre, numero]) => ({
  version,
  region,
  slug,
  titre,
  numero,
  sources: 2,
  a_moi: false,
}));

const DIRECTES = [
  {
    id: "55555555-5555-4555-8555-555555555555",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    auteur: "Léa",
    publiee_le: "2026-12-16T09:00:00Z",
    version_avant: V_AVANT,
    actuelle: true,
    a_moi: false,
    changements: [
      { cle: "info:accroche", genre: "info", avant: "La pate repose.", apres: "La pâte repose." },
    ],
  },
];

interface Envoi {
  route: string;
  corps: unknown;
}

/** Le serveur simulé : la boîte, et ce que la page envoie. `statut` répond aux décisions. */
async function serveur(page: Page, boite: Record<string, unknown>) {
  const envois: Envoi[] = [];
  const reglage = { statut: 200 };
  await page.route("**/api/relecture", (r) =>
    json(r, {
      propositions: [],
      signalements: [],
      fiches: [],
      total: 20,
      directes: [],
      demandes: [],
      mesures: [],
      admin: false,
      ...boite,
    }),
  );
  for (const route of [
    "relecture/proposition",
    "relecture/signalement",
    "relecture/fiches",
    "relecture/demande",
    "fiches/restaurer",
  ])
    await page.route(`**/api/${route}`, (r) => {
      envois.push({ route, corps: r.request().postDataJSON() });
      if (reglage.statut === 0) return r.abort();
      return json(r, reglage.statut === 200 ? { ok: true } : { erreur: "x" }, reglage.statut);
    });
  return { envois, reglage };
}

/** Les 10 secondes d'« Annuler » passent sans attendre. */
async function dixSecondes(page: Page) {
  await page.clock.runFor(10_500);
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

const CAMILLE = "Camille propose un autre ingrédient ou une autre dose pour « Dal tadka ».";
const SAM = "Sam propose un autre temps de cuisson pour « Dal tadka ».";
/** La même phrase, quelles que soient les espaces insécables. */
const dit = (phrase: string) =>
  new RegExp(phrase.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&").replace(/ /g, "\\s"));

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
});

test("un membre ou un visiteur ne voit pas la boîte", async ({ page }) => {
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

test("tout est dans la boîte, le plus grave en haut", async ({ page, isMobile }) => {
  await serveur(page, {
    propositions: PROPOSITIONS,
    signalements: SIGNALEMENTS,
    fiches: FICHES,
    directes: DIRECTES,
  });
  await page.goto(RELECTURE);
  // Le nombre ne compte que les gens qui attendent, pas les fiches à vérifier.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("À faire · 3");
  await expect(page.getByRole("heading", { name: /^Urgent\s:\ssanté 2/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Quelqu’un attend 1/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /16 sur 20 vérifiées/ })).toBeVisible();
  await expect(page.getByText(/«\spate\s» devient «\spâte\s»/)).toBeVisible();
  await expect(page.getByText("Ratatouille", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Voir l’autre fiche" }).click();
  await expect(page.getByText("Ratatouille")).toBeVisible();
  if (isMobile) {
    await expect(page.getByRole("button", { name: "Accepter" })).toHaveCount(2);
  } else {
    // Dès 900 px : la première ligne est déjà ouverte à droite.
    await expect(page.locator('main button[aria-current="true"]')).toContainText(
      "un problème d’allergène",
    );
    await expect(page.getByRole("link", { name: /Corriger la fiche/ })).toBeVisible();
  }
  await sansViolation(page, "boîte");
});

test("accepter : la décision part après 10 secondes, et « Annuler » la retient", async ({
  page,
}) => {
  const { envois } = await serveur(page, { propositions: [PROPOSITIONS[0]] });
  await page.goto(RELECTURE);
  const ligne = page.getByRole("heading", { name: dit(CAMILLE) });
  await expect(ligne).toBeVisible();
  await expect(page.getByText("1 c. à soupe huile neutre")).toBeVisible();
  await expect(page.getByText(/^Allergène retiré\s:\slait/)).toBeVisible();
  await page.getByRole("button", { name: "Accepter" }).click();
  await expect(ligne).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Accepté. Camille reçoit un merci.");
  const annuler = page.getByRole("button", { name: "Annuler" });
  await expect(annuler).toBeFocused();
  await sansViolation(page, "annuler");
  await page.clock.runFor(5_000);
  await annuler.click();
  await expect(ligne).toBeFocused();
  await dixSecondes(page);
  expect(envois).toEqual([]);

  await page.getByRole("button", { name: "Accepter" }).click();
  await page.mouse.move(0, 0);
  await dixSecondes(page);
  await expect(annuler).toHaveCount(0);
  await expect
    .poll(() => envois)
    .toEqual([
      {
        route: "relecture/proposition",
        corps: { id: PROPOSITIONS[0]!.id, decision: "validated" },
      },
    ]);
});

test("refuser : un geste pour le motif ; une autre décision envoie la première", async ({
  page,
  isMobile,
}) => {
  const { envois } = await serveur(page, { propositions: PROPOSITIONS });
  await page.goto(RELECTURE);
  await page.getByRole("button", { name: "Refuser" }).first().click();
  const feuille = page.getByRole("dialog", { name: "Refuser, parce que…" });
  await expect(feuille.getByText("Camille reçoit ce message et peut contester.")).toBeVisible();
  await sansViolation(page, "refuser");
  await feuille.getByLabel("Ajouter une phrase (facultatif)").fill("Le ghee contient du lait.");
  await feuille.getByRole("button", { name: /Risque pour la santé/ }).click();
  await expect(page.getByRole("status")).toHaveText(/Refusé\s: risque pour la santé\./);
  expect(envois).toEqual([]);
  if (!isMobile) await expect(page.getByRole("heading", { name: dit(SAM) })).toBeVisible();

  await page.getByRole("button", { name: "Poser une question à Sam" }).click();
  const question = page.getByRole("dialog", { name: "Votre question à Sam" });
  await question.getByRole("button", { name: "Envoyer" }).click();
  await expect(question.getByRole("alert")).toBeVisible();
  await question.getByLabel("Votre question").fill("Quel autocuiseur ?");
  await question.getByRole("button", { name: "Envoyer" }).click();
  // La première est partie dès la seconde décision ; la page qui se ferme envoie celle-ci.
  await expect.poll(() => envois.length).toBe(1);
  expect(envois[0]!.corps).toEqual({
    id: PROPOSITIONS[0]!.id,
    decision: "refused",
    motif:
      "Risque pour la santé. Merci pour votre proposition. Nous ne pouvons pas la publier, car la cuisson, la dose ou l’allergène pourrait rendre quelqu’un malade. Nos repères sont sur la page Sécurité en cuisine. Le ghee contient du lait.",
  });
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect.poll(() => envois.length).toBe(2);
  expect(envois[1]!.corps).toEqual({
    id: PROPOSITIONS[1]!.id,
    decision: "asked",
    motif: "Quel autocuiseur ?",
  });
});

test("une décision qui ne part pas ramène la ligne et le dit", async ({ page }) => {
  const { envois, reglage } = await serveur(page, { propositions: [PROPOSITIONS[1]] });
  await page.goto(RELECTURE);
  const ligne = page.getByRole("heading", { name: dit(SAM) });
  reglage.statut = 0;
  await page.getByRole("button", { name: "Accepter" }).click();
  await page.mouse.move(0, 0);
  await dixSecondes(page);
  await expect(page.locator("main").getByRole("alert")).toContainText("pas de réseau");
  await expect(ligne).toBeVisible();
  await sansViolation(page, "échec");
  reglage.statut = 409;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("la fiche a changé");
  expect(envois).toHaveLength(2);
  await page.getByRole("button", { name: "Compris" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
});

test("sa propre proposition, une fiche qui a changé, une réponse attendue", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "tout se lit d'un coup sur téléphone");
  const { envois } = await serveur(page, {
    propositions: [
      { ...PROPOSITIONS[0], a_moi: true },
      { ...PROPOSITIONS[1], a_jour: false },
      {
        ...PROPOSITIONS[1],
        id: "77777777-7777-4777-8777-777777777777",
        auteur: "Noor",
        statut: "asked",
      },
    ],
  });
  await page.goto(RELECTURE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("À faire · 2");
  await expect(page.getByRole("heading", { name: /^En attente de l’auteur 1/ })).toBeVisible();
  await expect(page.getByText(/^Vous proposez/)).toBeVisible();
  await expect(page.getByText(/C’est votre propre proposition/)).toBeVisible();
  await page.getByRole("button", { name: "Demander à Sam de la reprendre" }).click();
  await page.getByRole("button", { name: "Retirer" }).click();
  await expect.poll(() => envois.length).toBe(1);
  expect(envois[0]!.corps).toMatchObject({ id: PROPOSITIONS[1]!.id, decision: "asked" });
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect.poll(() => envois.length).toBe(2);
  expect(envois[1]!.corps).toEqual({ id: PROPOSITIONS[0]!.id, decision: "withdrawn" });
});

test("un refus contesté revient, avec le premier motif et la réponse", async ({ page }) => {
  const contestation = {
    texte: "J’ai ajouté la source que vous demandiez.",
    conteste_le: "2026-12-16T09:00:00Z",
    premier_motif: "Pas de source. Pouvez-vous citer une source ?",
    decide_le: "2026-12-14T09:00:00Z",
  };
  const { envois } = await serveur(page, {
    propositions: [{ ...PROPOSITIONS[1], contestation }],
  });
  await page.goto(RELECTURE);
  await expect(
    page.getByRole("heading", { name: dit("Sam conteste votre refus sur « Dal tadka ».") }),
  ).toBeVisible();
  await expect(page.getByText(/refusé le 14 déc\.\s: pas de source/).first()).toBeVisible();
  await expect(page.getByText(/J’ai ajouté la source/)).toBeVisible();
  await sansViolation(page, "contestation");
  await page.getByRole("button", { name: "Maintenir le refus" }).click();
  const feuille = page.getByRole("dialog", { name: /Maintenir le refus, parce que/ });
  await expect(feuille.getByText(/seconde décision est définitive/)).toBeVisible();
  await feuille.getByRole("button", { name: /^Erreur/ }).click();
  await dixSecondes(page);
  await expect
    .poll(() => envois)
    .toEqual([
      {
        route: "relecture/proposition",
        corps: {
          id: PROPOSITIONS[1]?.id,
          decision: "refused",
          motif:
            "Erreur. Merci d’avoir pris le temps. Avec ce changement, la recette ne marcherait plus comme prévu. Si vous l’avez cuisinée ainsi, racontez-nous comment et proposez-la à nouveau.",
        },
      },
    ]);
});

test("un signalement : corriger la fiche, puis dire que c'est fait", async ({ page, context }) => {
  const { envois } = await serveur(page, { signalements: SIGNALEMENTS });
  await page.goto(RELECTURE);
  await expect(page.getByText("Contient du lait")).toBeVisible();
  await expect(page.getByText(/Allergène en vérification\s» est affiché/)).toBeVisible();
  await sansViolation(page, "signalement");
  const [editeur] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("link", { name: /Corriger la fiche/ }).click(),
  ]);
  expect(editeur.url()).toContain("/fr/modifier/asie-du-sud/dal-tadka");
  await editeur.close();
  await expect.poll(() => envois.length).toBe(1);
  expect(envois[0]!.corps).toEqual({ id: SIGNALEMENTS[0]!.id, statut: "in_progress" });
  await expect(page.getByText(/pris en charge/).last()).toBeVisible();
  await page.getByRole("button", { name: "C’est corrigé" }).click();
  await page.mouse.move(0, 0);
  await dixSecondes(page);
  await expect.poll(() => envois.length).toBe(2);
  expect(envois[1]!.corps).toEqual({
    id: SIGNALEMENTS[0]!.id,
    statut: "fixed",
    reponse: "Merci\u202f! La fiche est corrigée.",
  });
});

test("un contenu illicite se règle avec une réponse motivée", async ({ page }) => {
  const { envois } = await serveur(page, {
    signalements: [
      {
        ...SIGNALEMENTS[0],
        genre: "illegal",
        type: "copie",
        juste: null,
        comment: [],
        bandeau: false,
        explication: "C’est mon texte.",
        nom: "Alex",
        email: "alex@exemple.test",
      },
    ],
  });
  await page.goto(RELECTURE);
  await expect(page.getByRole("heading", { name: /contenu illicite 1/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "alex@exemple.test" })).toBeVisible();
  await page.getByRole("button", { name: "Classer" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Pas illicite/ })
    .click();
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect.poll(() => envois.length).toBe(1);
  expect(envois[0]!.corps).toEqual({
    id: SIGNALEMENTS[0]!.id,
    statut: "refused",
    reponse:
      "Pas illicite. Nous avons examiné ce contenu : il ne nous paraît pas illicite.".replace(
        " :",
        "\u202f:",
      ),
  });
});

test("vérifier une fiche : 4 points, puis « Vérifiée »", async ({ page, isMobile }) => {
  const aMoi = { ...FICHES[1], a_moi: true };
  const boite = { fiches: [FICHES[0], aMoi] };
  const { envois } = await serveur(page, boite);
  await page.goto(RELECTURE);
  await expect(page.getByText("Personne n’attend.").first()).toBeVisible();
  if (isMobile) await page.getByRole("button", { name: "Vérifier Dal tadka" }).click();
  await expect(page.getByRole("heading", { name: "Dal tadka", level: 2 })).toBeVisible();
  const marquer = page.getByRole("button", { name: /Marquer « Vérifiée »/ });
  await expect(marquer).toHaveAttribute("aria-disabled", "true");
  // Le bouton reste lisible et atteignable au clavier, mais ne fait rien.
  await marquer.click({ force: true });
  await expect(page.getByRole("button", { name: "Annuler" })).toHaveCount(0);
  for (const case_ of await page.getByRole("checkbox").all()) await case_.check();
  await expect(page.getByText("4 sur 4")).toBeVisible();
  await sansViolation(page, "vérifier");
  await marquer.click();
  await expect(page.getByRole("status")).toHaveText("Dal tadka est vérifiée.");
  // Après l'envoi, la page relit la boîte : la fiche vérifiée n'y est plus.
  boite.fiches = [aMoi];
  await page.mouse.move(0, 0);
  await dixSecondes(page);
  await expect
    .poll(() => envois)
    .toEqual([{ route: "relecture/fiches", corps: { version: FICHES[0]!.version } }]);
  // L'admin seul peut vérifier sa propre version : la base décide, la page le dit.
  if (isMobile) await page.getByRole("button", { name: "Vérifier Mafé" }).click();
  await expect(page.getByText(/Cette version est la vôtre/)).toBeVisible();
});

test("restaurer depuis la boîte : une fiche, et une correction publiée sans relecture", async ({
  page,
  isMobile,
}) => {
  const { envois } = await serveur(page, { fiches: [FICHES[0]], directes: DIRECTES });
  await page.route("**/api/fiches/historique?**", (r) =>
    json(r, {
      relecteur: true,
      lignes: [4, 3, 2].map((numero) => ({
        genre: "version",
        id: `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa${numero}`,
        numero,
        cree_le: "2026-12-16T09:00:00Z",
        auteur: numero === 2 ? null : "Lisow",
        motif: numero === 2 ? "Fiche d’origine" : "Essai",
        courante: numero === 4,
      })),
    }),
  );
  await page.route("**/api/fiches/version?**", (r) =>
    json(r, {
      contenu: {
        accroche: r.request().url().endsWith("4") ? "Essai des lentilles." : "Des lentilles.",
      },
    }),
  );
  await page.goto(RELECTURE);
  if (isMobile) await page.getByRole("button", { name: "Vérifier Dal tadka" }).click();
  await page.getByRole("button", { name: "Restaurer une ancienne version" }).click();
  await expect(page.getByRole("radio", { name: /v3/ })).toBeChecked();
  await page.getByRole("radio", { name: /v2/ }).check();
  await expect(page.locator("mark").first()).toHaveText(/Essai/);
  await sansViolation(page, "restaurer");
  await page.getByRole("button", { name: "Restaurer la v2" }).click();
  const feuille = page.getByRole("dialog", { name: "Restaurer la v2, parce que…" });
  await feuille.getByRole("button", { name: "Annuler un essai" }).click();
  await expect(page.getByRole("status")).toHaveText("La v2 est restaurée.");
  await page.getByRole("button", { name: "Restaurer Dal tadka comme avant" }).click();
  await expect.poll(() => envois.length).toBe(1);
  expect(envois[0]).toEqual({
    route: "fiches/restaurer",
    corps: { version: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2", motif: "Annuler un essai." },
  });
  await expect(page.getByRole("status")).toHaveText("La version d’avant est restaurée.");
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect.poll(() => envois.length).toBe(2);
  expect(envois[1]!.corps).toMatchObject({ version: V_AVANT });
});

test("les recettes demandées : réunir, afficher, écarter, dire qu'on l'écrit", async ({
  page,
  isMobile,
}) => {
  const demande = (n: number, nom: string, plus = {}) => ({
    id: `00000000-0000-4000-8000-00000000d00${n}`,
    nom,
    pays: null,
    langue: "fr",
    statut: "pending",
    voix: n,
    cree_le: "2026-12-17T08:00:00Z",
    proche: null,
    proche_nom: null,
    recette: null,
    recette_nom: null,
    ...plus,
  });
  const pho = demande(1, "Phở bò", { statut: "listed", voix: 38, pays: "Viêt Nam" });
  const gateau = demande(2, "gâteau au yaourt de mamie");
  const chat = demande(3, "mon chat");
  const boite = {
    demandes: [demande(4, "pho", { proche: pho.id, proche_nom: "Phở bò" }), gateau, chat, pho],
  };
  const { envois } = await serveur(page, boite);
  await page.goto(RELECTURE);
  await expect(page.getByRole("heading", { name: /Recettes demandées 3/ })).toBeVisible();
  const ouvrir = async (phrase: string) => {
    if (!isMobile) await page.getByRole("button", { name: dit(phrase) }).click();
  };
  const bouton = (nom: string) => page.getByRole("button", { name: new RegExp(`^${nom}`) }).first();
  await sansViolation(page, "demandes");

  await ouvrir("On demande « pho ».");
  await expect(page.getByText(/Ressemble à «\sPhở bò\s», déjà à l’ardoise/)).toBeVisible();
  await bouton("Réunir avec Phở bò").click();
  // Après chaque envoi, la page relit la boîte : la demande réglée n'y est plus.
  boite.demandes = [gateau, chat, pho];
  await dixSecondes(page);
  await ouvrir("On demande « gâteau au yaourt de mamie ».");
  await bouton("Afficher").click();
  boite.demandes = [chat, pho];
  await dixSecondes(page);
  await ouvrir("On demande « mon chat ».");
  await bouton("Écarter").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Pas un plat/ })
    .click();
  boite.demandes = [pho];
  await dixSecondes(page);
  await page.getByText(/À l’ardoise\s: 1 recette demandée/).click();
  await page.getByRole("button", { name: /^Je l’écris/ }).click();
  await expect(page.getByRole("button", { name: /^Je l’écris/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect
    .poll(() => envois.map((e) => e.corps))
    .toEqual([
      { id: demande(4, "").id, statut: "merged", vers: pho.id },
      { id: demande(2, "").id, statut: "listed" },
      {
        id: demande(3, "").id,
        statut: "refused",
        reponse: "Pas un plat. Nous n’avons pas reconnu de recette dans ce nom.",
      },
      { id: pho.id, statut: "writing" },
    ]);
});

test("au clavier : J et K changent de ligne, A accepte, R refuse", async ({ page, isMobile }) => {
  test.skip(isMobile, "clavier d'ordinateur");
  await serveur(page, { propositions: PROPOSITIONS, fiches: FICHES });
  await page.goto(RELECTURE);
  await expect(page.getByRole("heading", { name: dit(CAMILLE) })).toBeVisible();
  // La ligne s'affiche un instant avant que la page écoute le clavier : une touche peut se perdre.
  await expect(async () => {
    await page.keyboard.press("j");
    await expect(page.getByRole("heading", { name: dit(SAM) })).toBeFocused({ timeout: 1000 });
  }).toPass();
  await page.keyboard.press("j");
  await expect(page.getByRole("heading", { name: "Dal tadka", level: 2 })).toBeVisible();
  // Une fiche entière ne se vérifie pas d'une touche.
  await page.keyboard.press("a");
  await expect(page.getByRole("button", { name: "Annuler" })).toHaveCount(0);
  await page.keyboard.press("k");
  await page.keyboard.press("k");
  await expect(page.getByRole("heading", { name: dit(CAMILLE) })).toBeVisible();
  await page.keyboard.press("r");
  const feuille = page.getByRole("dialog");
  // Dans un champ, une lettre reste une lettre.
  await feuille.getByRole("textbox").press("a");
  await expect(feuille.getByRole("textbox")).toHaveValue("a");
  await page.keyboard.press("Escape");
  await expect(feuille).toHaveCount(0);
  await page.keyboard.press("a");
  await expect(page.getByRole("status")).toHaveText("Accepté. Camille reçoit un merci.");
  await expect(page.getByRole("heading", { name: dit(SAM) })).toBeVisible();
});

test("les touches se coupent dans les réglages (WCAG 2.1.4)", async ({ page, isMobile }) => {
  test.skip(isMobile, "clavier d'ordinateur");
  await page.addInitScript(() => localStorage.setItem("wk-raccourcis", "non"));
  await serveur(page, { propositions: PROPOSITIONS });
  await page.goto(RELECTURE);
  await expect(page.getByRole("heading", { name: dit(CAMILLE) })).toBeVisible();
  await page.keyboard.press("j");
  await expect(page.getByRole("heading", { name: dit(CAMILLE) })).toBeVisible();
  await expect(page.locator("main kbd")).toHaveCount(0);
});

test("tout est fait, et la panne se rattrape", async ({ page }) => {
  let panne = true;
  await page.route("**/api/relecture", (r) =>
    panne
      ? json(r, { erreur: "indisponible" }, 503)
      : json(r, {
          propositions: [],
          signalements: [],
          fiches: [],
          total: 20,
          directes: [],
          demandes: [],
          mesures: [],
          admin: false,
        }),
  );
  await page.goto(RELECTURE);
  await expect(page.locator("main").getByRole("alert")).toContainText("La boîte ne se charge pas");
  panne = false;
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.getByText("Tout est fait.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("À faire");
  await sansViolation(page, "vide");
});

test("un script glissé dans la page ne se lance pas", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  for (const adresse of [RELECTURE, "/fr/relecture/essai", "/en/review", "/en/review/practice"]) {
    const reponse = await page.goto(adresse);
    const csp = reponse?.headers()["content-security-policy"] ?? "";
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(/script-src [^;]+/.exec(csp)?.[0]).not.toContain("unsafe-inline");
    // Une réponse de la relecture ne se garde nulle part.
    expect(reponse?.headers()["cache-control"]).toContain("no-store");
    // Le script du <head> et React tournent : la page n'a rien perdu.
    await expect(page.locator("html")).toHaveAttribute("data-moment", /./);
    expect(erreurs.filter((e) => /Content Security Policy/i.test(e))).toEqual([]);

    await page.evaluate(() => {
      document.body.insertAdjacentHTML("beforeend", '<img src="data:," onerror="window.pris = 1">');
      const s = document.createElement("div");
      s.innerHTML = '<a href="javascript:window.pris = 1" id="piege">piège</a>';
      document.body.append(s);
      document.getElementById("piege")?.click();
    });
    await expect.poll(() => erreurs.some((e) => /Content Security Policy/i.test(e))).toBe(true);
    expect(await page.evaluate(() => "pris" in window)).toBe(false);
    erreurs.length = 0;
  }
});
