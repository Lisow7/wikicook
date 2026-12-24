import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureException: () => undefined }));
const { ficheDeLaBase, fichesDuDepot } = await import("./recettes");

// Une version lue en base passe par le même schéma que les fichiers (jalon 5).
const dal = fichesDuDepot().find((f) => f.slug === "dal-tadka")!;
const ligne = (contenu: unknown, extra: object = {}) => ({
  region: "asie-du-sud",
  slug: "dal-tadka",
  statut: "to_review",
  contenu,
  ...extra,
});

describe("fiche lue en base", () => {
  it("accepte la version importée et prend le statut calculé par la base", () => {
    const f = ficheDeLaBase(ligne(JSON.parse(JSON.stringify(dal))));
    expect(f?.titre).toBe(dal.titre);
    expect(f?.histoire).toEqual(dal.histoire);
    expect(f?.statut).toBe("a_relire");
    // Une fiche relue en base reste affichée « vérifiée ».
    const verifiee = ficheDeLaBase(
      ligne(JSON.parse(JSON.stringify(dal)), {
        statut: "verified",
        verifiee_le: "2027-01-05T09:00:00+00:00",
      }),
    );
    expect(verifiee?.statut).toBe("verifiee");
    expect(verifiee?.verifieeLe).toBe("2027-01-05T09:00:00+00:00");
    expect(f).not.toHaveProperty("verifieeLe");
  });

  it("refuse une version invalide, incohérente ou qui ne correspond pas à son adresse", () => {
    const copie = () => JSON.parse(JSON.stringify(dal)) as Record<string, unknown>;
    expect(ficheDeLaBase(ligne({ ...copie(), portions: 0 }))).toBeNull();
    expect(ficheDeLaBase(ligne({ ...copie(), inconnu: 1 }))).toBeNull();
    expect(ficheDeLaBase(ligne(copie(), { slug: "autre" }))).toBeNull();
    expect(ficheDeLaBase(ligne({ ...copie(), histoire: [1] }))).toBeNull();
    // Une étape qui cite un ingrédient absent : incohérence détectée comme pour les fichiers.
    const c = copie() as { temps: { etapes: { texte: string }[] }[] };
    c.temps[0]!.etapes[0]!.texte = "Ajouter {fantome}.";
    expect(ficheDeLaBase(ligne(c))).toBeNull();
    expect(ficheDeLaBase({ region: 1 })).toBeNull();
  });
});
