import { expect, test } from "@playwright/test";

// La CI construit le site avec DOMAINE_ACTIF=oui (voir .github/workflows/ci.yml).
test.skip(!process.env.CI, "redirection vérifiée sur la construction de la CI");

test("l'adresse technique Vercel renvoie vers wikicook.fr, chemin gardé", async ({ request }) => {
  const reponse = await request.get("/fr/recettes/asie-du-sud/dal-tadka?x=1", {
    headers: { host: "wikicook-cnzi.vercel.app" },
    maxRedirects: 0,
  });
  expect(reponse.status()).toBe(308);
  expect(reponse.headers()["location"]).toBe(
    "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka?x=1",
  );
});

test("les autres adresses ne sont pas redirigées", async ({ request }) => {
  const reponse = await request.get("/fr", { maxRedirects: 0 });
  expect(reponse.status()).toBe(200);
});
