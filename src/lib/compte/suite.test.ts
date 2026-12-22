import { describe, expect, it } from "vitest";
import { suiteValide } from "./suite";

describe("suiteValide", () => {
  it("garde un chemin interne", () => {
    expect(suiteValide("/fr/modifier/inde/dal-tadka")).toBe("/fr/modifier/inde/dal-tadka");
    expect(suiteValide("/en/edit/india/dal-tadka")).toBe("/en/edit/india/dal-tadka");
  });
  it("refuse tout le reste", () => {
    for (const v of [
      null,
      undefined,
      "",
      "/",
      "//exemple.com/fr",
      "https://exemple.com/fr/x",
      "/de/x",
      "/fr/../x",
      "/fr/x?y=1",
      "/fr/X",
      `/fr/${"a".repeat(300)}`,
    ]) {
      expect(suiteValide(v)).toBeNull();
    }
  });
});
