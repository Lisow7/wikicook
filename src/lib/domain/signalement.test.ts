import { describe, expect, it } from "vitest";
import { CIBLE, libelleCible, messageDiscord, messageStatut, neutraliser } from "./signalement";

describe("signalement vers Discord", () => {
  it("désarme les mentions, la mise en forme et les liens", () => {
    const t = neutraliser("@everyone **gras** https://pub.test <@123>", 200);
    expect(t).not.toContain("@everyone");
    expect(t).not.toMatch(/(^|[^\\])\*\*/);
    expect(t).not.toContain("https://");
    expect(t).toContain("@\u200Beveryone");
  });

  it("coupe un texte trop long", () => {
    expect(neutraliser("a".repeat(50), 10)).toHaveLength(10);
  });

  it("ne met ni e-mail ni identifiant de compte dans le message", () => {
    const { titre, contenu } = messageDiscord({
      genre: "illegal",
      numero: 412,
      code: "#K7F3-92QD",
      fiche: "Dal tadka",
      adresse: "https://exemple.test/fr/recettes/asie-du-sud/dal-tadka",
      cible: "photo",
      type: "copie",
      explication: "Photo copiée de mon site",
    });
    expect(titre).toBe("[Illicite] Dal tadka · Photo · Texte ou photo copiés");
    expect(contenu).toContain("n° 412");
    expect(contenu).toContain("#K7F3-92QD");
    expect(contenu).toContain("<https://exemple.test/fr/recettes/asie-du-sud/dal-tadka>");
    expect(contenu).not.toMatch(/@[a-z]/i);
    expect(contenu.length).toBeLessThanOrEqual(2000);
  });

  it("décrit une erreur d'étape", () => {
    const { titre, contenu } = messageDiscord({
      genre: "error",
      numero: 1,
      code: "#0000-0000",
      fiche: "Dal tadka",
      adresse: null,
      cible: "etape:1:2",
      type: "temps",
      ecrit: "40 min",
      juste: "50 min",
      comment: ["cuisine"],
    });
    expect(titre).toBe("[Erreur] Dal tadka · Étape 1.2 · Temps");
    expect(contenu).toContain("Comment : je l’ai cuisinée");
  });

  it("accepte seulement les emplacements connus", () => {
    expect(CIBLE.test("etape:2:1")).toBe(true);
    expect(CIBLE.test("ingredient:toor-dal")).toBe(true);
    expect(CIBLE.test("etape:2")).toBe(false);
    expect(CIBLE.test("<script>")).toBe(false);
    expect(libelleCible("sources")).toBe("Sources");
  });

  it("annonce un changement de statut", () => {
    expect(messageStatut("fixed", "Temps passé à 45 min")).toBe(
      "**Corrigé** : Temps passé à 45 min",
    );
    expect(messageStatut("in_progress", null)).toBe("**Pris en charge**");
  });
});
