import { expect, test } from "@playwright/test";

test("la copie publique des fiches ne dit rien des personnes", async ({ request }) => {
  test.skip(!process.env.SUPABASE_URL, "Demande la base locale (SUPABASE_URL)");
  const r = await request.get("/api/fiches/copie");
  expect(r.status()).toBe(200);
  const lu = (await r.json()) as {
    fiches: { page: string; historique: string; fiche: Record<string, unknown> }[];
  };
  const dal = lu.fiches.find((f) => f.fiche.slug === "dal-tadka");
  expect(dal?.page).toBe("https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka");
  expect(dal?.historique).toBe("https://wikicook.fr/fr/historique/asie-du-sud/dal-tadka");
  expect(Object.keys(dal ?? {}).sort()).toEqual(["fiche", "historique", "page"]);
  for (const cle of ["pseudo", "author_id", "auteur", "recette", "version", "statut"])
    expect(dal?.fiche).not.toHaveProperty(cle);
});
