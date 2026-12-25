import { describe, expect, it } from "vitest";
import {
  CIBLE,
  estUrgent,
  libelleCible,
  messageContestation,
  messageDiscord,
  messagePropositionUrgente,
  messageResume,
  messageStatut,
  neutraliser,
} from "./signalement";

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

describe("alertes regroupées (planche « À faire »)", () => {
  const BOITE = "https://exemple.test/fr/relecture";

  it("prévient tout de suite pour la santé et l'illicite, pas pour le reste", () => {
    expect(estUrgent("error", "allergene")).toBe(true);
    expect(estUrgent("illegal", "copie")).toBe(true);
    expect(estUrgent("error", "quantite")).toBe(false);
  });

  it("annonce une modification qui touche à la santé, sans mention possible", () => {
    const { titre, contenu } = messagePropositionUrgente(
      "asie-du-sud/dal-tadka",
      [
        { code: "allergene_retire", detail: "lait" },
        { code: "nouvelle", detail: "@everyone" },
      ],
      BOITE,
    );
    expect(titre).toBe("[Santé] asie-du-sud/dal-tadka · modification à relire");
    expect(contenu).toContain("Allergène retiré : lait");
    expect(contenu).toContain("Alerte : @\u200Beveryone");
    expect(contenu).toContain(`<${BOITE}>`);
    expect(messagePropositionUrgente("a/b", [], BOITE).contenu).toContain("sécurité");
  });

  it("résume la journée en nombres", () => {
    const maintenant = new Date("2026-12-24T07:30:00Z");
    const r = {
      propositions: 2,
      signalements: 1,
      contestations: 0,
      depuis: "2026-12-22T07:00:00Z",
    };
    expect(messageResume(r, BOITE, maintenant)).toEqual({
      titre: "[Résumé] 3 personnes attendent",
      contenu: `2 modifications · 1 signalement\nLa plus ancienne attend depuis 2 jours.\nÀ faire : <${BOITE}>`,
    });
    const seul = { propositions: 0, signalements: 0, contestations: 1, depuis: null };
    expect(messageResume(seul, BOITE, maintenant)).toEqual({
      titre: "[Résumé] 1 personne attend",
      contenu: `1 refus contesté\nÀ faire : <${BOITE}>`,
    });
    expect(messageResume({ ...seul, contestations: 0 }, BOITE, maintenant)).toBeNull();
    const hier = { ...seul, contestations: 2, depuis: "2026-12-23T07:00:00Z" };
    expect(messageResume(hier, BOITE, maintenant)?.contenu).toContain("depuis 1 jour.");
    const plats = (demandes: number) =>
      messageResume({ ...seul, contestations: 0, demandes }, BOITE, maintenant)?.contenu;
    expect(plats(1)).toContain("1 recette demandée\n");
    expect(plats(2)).toContain("2 recettes demandées\n");
    expect(plats(0)).toBeUndefined();
  });

  it("joint une contestation au fil du signalement", () => {
    expect(messageContestation("J'ai une *source*")).toBe(
      "**Refus contesté** : « J'ai une \\*source\\* »",
    );
  });
});
