import { describe, expect, it } from "vitest";
import { redirectionDiscord } from "./discord";
import { INVITATION_DISCORD } from "./site";

describe("redirectionDiscord", () => {
  it("ne crée aucune adresse sans invitation", () => {
    expect(redirectionDiscord("")).toEqual([]);
  });

  it("mène à l'invitation, sans que le navigateur la retienne", () => {
    expect(redirectionDiscord("abc123")).toEqual([
      { source: "/discord", destination: "https://discord.gg/abc123", permanent: false },
    ]);
  });

  it("l'invitation est un code seul, pas une adresse entière", () => {
    expect(INVITATION_DISCORD).toMatch(/^[A-Za-z0-9-]*$/);
  });
});
