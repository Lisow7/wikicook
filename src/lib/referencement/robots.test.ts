import { describe, expect, it } from "vitest";
import { reglesRobots, ROBOTS_ENTRAINEMENT } from "./robots";

describe("reglesRobots", () => {
  it("bloque tout pendant le développement", () => {
    expect(reglesRobots(false)).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });

  it("une fois publié, refuse les robots d'entraînement et laisse passer les autres", () => {
    const { rules } = reglesRobots(true);
    expect(rules).toEqual([
      { userAgent: [...ROBOTS_ENTRAINEMENT], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/", "/*/compte", "/*/carnet", "/*/recherche"] },
    ]);
    expect(reglesRobots(true).sitemap).toBe("https://wikicook.fr/sitemap.xml");
  });

  it("ne bloque jamais les robots qui citent leurs sources", () => {
    for (const robot of [
      "Googlebot",
      "Bingbot",
      "OAI-SearchBot",
      "Claude-SearchBot",
      "PerplexityBot",
    ]) {
      expect(ROBOTS_ENTRAINEMENT).not.toContain(robot);
    }
  });
});
