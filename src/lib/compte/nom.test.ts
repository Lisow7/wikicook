import { describe, expect, it } from "vitest";
import { schemaNom } from "./nom";

describe("nom affiché", () => {
  it.each([
    ["  Camille   B. ", "Camille B."],
    ["林さん", "林さん"],
    ["🍋", "🍋"],
    ["Zoé 👩‍🍳", "Zoé 👩‍🍳"],
    ["e\u0301lise", "élise"],
  ])("accepte et range %j", (saisi, garde) => {
    expect(schemaNom.parse(saisi)).toBe(garde);
  });

  it.each(["", "   ", "\u200b\u200b", "...", "a\u202eb", "a\u0000b", "x".repeat(41)])(
    "refuse %j",
    (saisi) => {
      expect(schemaNom.safeParse(saisi).success).toBe(false);
    },
  );
});
