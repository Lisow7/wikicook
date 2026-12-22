import { expect, test } from "@playwright/test";

// Sonde de disponibilité : UptimeRobot attend un 200 contenant « "etat":"ok" ».
test("la sonde répond ok quand le site et la base marchent", async ({ request }) => {
  const r = await request.get("/api/sante");
  expect(r.status()).toBe(200);
  expect(await r.json()).toMatchObject({ etat: "ok", base: "ok" });
});
