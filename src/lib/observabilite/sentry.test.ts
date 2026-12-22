import { describe, expect, it } from "vitest";
import type { ErrorEvent } from "@sentry/nextjs";
import { optionsCommunes, retirerDonneesPersonnelles, sentryActif } from "./sentry";

describe("retirerDonneesPersonnelles", () => {
  it("retire l'utilisateur, les cookies, les en-têtes, le corps et les paramètres d'URL", () => {
    const evenement = {
      type: undefined,
      user: { ip_address: "203.0.113.7", email: "a@exemple.fr" },
      request: {
        url: "https://wikicook.fr/fr/recettes?courriel=a@exemple.fr",
        cookies: { session: "x" },
        headers: { authorization: "Bearer x" },
        data: { motDePasse: "x" },
        query_string: "courriel=a@exemple.fr",
      },
    } as ErrorEvent;

    const nettoye = retirerDonneesPersonnelles(evenement);

    expect(nettoye.user).toBeUndefined();
    expect(nettoye.request).toEqual({ url: "https://wikicook.fr/fr/recettes" });
  });

  it("laisse passer un événement sans requête", () => {
    const evenement = { type: undefined, message: "boum" } as ErrorEvent;
    expect(retirerDonneesPersonnelles(evenement)).toEqual({ type: undefined, message: "boum" });
  });
});

describe("optionsCommunes", () => {
  it("n'envoie rien hors de Vercel (local, CI)", () => {
    expect(optionsCommunes.enabled).toBe(false);
  });

  it("n'est actif que sur les déploiements de notre dépôt", () => {
    expect(sentryActif("production", "Lisow7")).toBe(true);
    expect(sentryActif("preview", "lisow7")).toBe(true);
    expect(sentryActif("production", "quelqu-un")).toBe(false);
    expect(sentryActif("production", undefined)).toBe(false);
    expect(sentryActif("development", "Lisow7")).toBe(false);
  });

  it("ne collecte ni données personnelles ni traces de performance", () => {
    expect(optionsCommunes.dataCollection).toEqual({
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    });
    expect(optionsCommunes.tracesSampleRate).toBe(0);
    expect(optionsCommunes.dsn).toContain(".ingest.de.sentry.io/");
  });
});
