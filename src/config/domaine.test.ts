import { describe, expect, it } from "vitest";
import { DOMAINE, HOTE_TECHNIQUE, redirectionsDomaine } from "./domaine";

describe("redirectionsDomaine", () => {
  it("ne redirige rien tant que le domaine n'est pas actif", () => {
    expect(redirectionsDomaine({})).toEqual([]);
    expect(redirectionsDomaine({ DOMAINE_ACTIF: "1" })).toEqual([]);
  });

  it("redirige seulement l'hôte technique, en gardant le chemin", () => {
    const [r] = redirectionsDomaine({ DOMAINE_ACTIF: "oui" });
    expect(r).toEqual({
      source: "/:chemin*",
      has: [{ type: "host", value: HOTE_TECHNIQUE }],
      destination: `${DOMAINE}/:chemin*`,
      permanent: true,
    });
  });
});
