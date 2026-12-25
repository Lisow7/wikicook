import { describe, expect, it } from "vitest";
import { courrielSecurite, type Securite } from "./securite";

const GENRES: Securite[] = [
  "adresseChangee",
  "adresseDejaPrise",
  "compteSupprime",
  "compteInactif",
];

describe("e-mails de sécurité", () => {
  it.each(GENRES.flatMap((g) => (["fr", "en"] as const).map((l) => [g, l] as const)))(
    "%s en %s : sans désinscription, sans image ni pistage, sans trou",
    (genre, langue) => {
      const c = courrielSecurite(genre, langue, new Date("2029-01-24T00:00:00Z"));
      expect(c.desabonnement).toBeNull();
      expect(c.html).toContain(`<html lang="${langue}">`);
      expect(c.html + c.texte).not.toMatch(/<img|<script|utm_|\{date\}|undefined/i);
    },
  );

  it("donne la date limite et le lien de connexion avant d'effacer un compte inactif", () => {
    const fr = courrielSecurite("compteInactif", "fr", new Date("2029-01-24T00:00:00Z"));
    expect(fr.texte).toContain("Connectez-vous avant le 24 janvier 2029");
    expect(fr.html).toContain('href="https://wikicook.fr/fr/connexion"');
    const en = courrielSecurite("compteInactif", "en", new Date("2029-01-24T00:00:00Z"));
    expect(en.texte).toContain("Sign in before 24 January 2029");
    expect(en.texte).toContain("https://wikicook.fr/en/sign-in");
  });

  it("prévient l'ancienne adresse et dit quoi faire", () => {
    const c = courrielSecurite("adresseChangee", "fr");
    expect(c.sujet).toBe("Votre adresse a changé");
    expect(c.texte).toContain("répondez à cet e-mail");
    expect(c.html).not.toContain("Me connecter");
  });
});
