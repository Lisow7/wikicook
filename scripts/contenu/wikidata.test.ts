import { describe, expect, it } from "vitest";
import { transformer } from "./wikidata.mts";

describe("copie Wikidata", () => {
  it("garde les langues voulues, sans doublon ni vide", () => {
    const entites = transformer({
      entities: {
        Q41611: {
          id: "Q41611",
          labels: {
            fr: { value: "coriandre" },
            en: { value: "coriander" },
            ru: { value: "кориандр" },
          },
          aliases: { en: [{ value: "cilantro" }, { value: "cilantro" }, { value: " " }] },
        },
      },
    });
    expect(entites).toEqual({
      Q41611: { libelles: { fr: "coriandre", en: "coriander" }, alias: { en: ["cilantro"] } },
    });
  });

  it("refuse un identifiant introuvable", () => {
    expect(() => transformer({ entities: { Q0: { missing: "" } } })).toThrow(/introuvable/);
  });
});
