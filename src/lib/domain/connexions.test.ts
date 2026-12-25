import { describe, expect, it } from "vitest";
import { adresseApresRetrait, retirable, type Identite } from "./connexions";

const identite = (id: string, email: string | null, jour: number, verifiee = true): Identite => ({
  id,
  fournisseur: id,
  email,
  verifiee,
  ajouteeLe: `2026-12-${String(jour).padStart(2, "0")}T10:00:00Z`,
});

describe("retirer une connexion", () => {
  const google = identite("google", "a@exemple.test", 1);
  const discord = identite("discord", "b@exemple.test", 2);
  const code = identite("email", "a@exemple.test", 3);

  it("jamais la dernière, ni une connexion inconnue", () => {
    expect(retirable([google], "google")).toBe(false);
    expect(retirable([google, discord], "google")).toBe(true);
    expect(retirable([google, discord], "autre")).toBe(false);
  });

  it("garde l'adresse si une autre connexion la porte", () => {
    expect(adresseApresRetrait([google, discord, code], "a@exemple.test", "google")).toBe(
      "a@exemple.test",
    );
    expect(adresseApresRetrait([google, discord], "a@exemple.test", "discord")).toBe(
      "a@exemple.test",
    );
  });

  it("sinon prend une adresse vérifiée, la plus ancienne", () => {
    expect(adresseApresRetrait([google, discord], "a@exemple.test", "google")).toBe(
      "b@exemple.test",
    );
    const nonVerifiee = identite("x", "x@exemple.test", 1, false);
    const plusTard = identite("y", "y@exemple.test", 9);
    expect(
      adresseApresRetrait([google, nonVerifiee, plusTard, discord], "a@exemple.test", "google"),
    ).toBe("b@exemple.test");
  });

  it("sans autre adresse connue, ne promet rien de neuf", () => {
    const sans = identite("discord", null, 2);
    expect(adresseApresRetrait([google, sans], "a@exemple.test", "google")).toBe("a@exemple.test");
  });
});
