import { describe, expect, it } from "vitest";
import { fichiers } from "./copie.mts";

const ligne = (region: string, slug: string, titre = "Dal tadka") => ({
  page: `https://exemple.test/fr/recettes/${region}/${slug}`,
  historique: `https://exemple.test/fr/historique/${region}/${slug}`,
  fiche: { region, slug, titre },
});

describe("copie publique des fiches", () => {
  it("écrit un fichier par fiche, et une liste qui mène aux auteurs", () => {
    const f = fichiers({ fiches: [ligne("asie-du-sud", "dal-tadka")] });
    expect([...f.keys()]).toEqual([
      "fiches/asie-du-sud/dal-tadka.json",
      "README.md",
      "vercel.json",
    ]);
    expect(f.get("README.md")).toContain(
      "[auteurs et versions](https://exemple.test/fr/historique/asie-du-sud/dal-tadka)",
    );
  });

  it("refuse une adresse qui sortirait du dossier", () => {
    expect(() => fichiers({ fiches: [ligne("..", "dal-tadka")] })).toThrow("région");
    expect(() => fichiers({ fiches: [ligne("europe", "../../README")] })).toThrow("adresse");
  });

  it("s'arrête plutôt que d'écrire une copie vide", () => {
    expect(() => fichiers({ fiches: [] })).toThrow("aucune fiche");
    expect(() => fichiers({ erreur: "indisponible" })).toThrow("aucune fiche");
    expect(() => fichiers(null)).toThrow("aucune fiche");
  });

  it("un titre ne peut pas casser la liste", () => {
    const f = fichiers({ fiches: [ligne("europe", "tarte", "Tarte](https://pub.test)")] });
    expect(f.get("README.md")).not.toContain("](https://pub.test)");
  });
});
