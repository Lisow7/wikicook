import { describe, expect, it } from "vitest";
import {
  courrielProposition,
  courrielSignalement,
  echapper,
  lienDesabonnement,
  lienUnClic,
} from "./modeles";

const JETON = "3f1c2b8a-9d4e-4c1a-8b2f-0e6d5c4b3a21";

describe("e-mail « signalement corrigé »", () => {
  const c = courrielSignalement({
    langue: "fr",
    jeton: JETON,
    code: "#K7Q2-9XMD",
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    reponse: "Bien vu, 40 min en casserole.",
  });

  it("sujet avec le code de suivi", () => {
    expect(c.sujet).toBe("Votre signalement #K7Q2-9XMD est corrigé");
  });

  it("fiche, réponse, bouton et lien de désinscription", () => {
    expect(c.html).toContain("<strong>Dal tadka</strong>");
    expect(c.html).toContain("Bien vu, 40 min en casserole.");
    expect(c.html).toContain('href="https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka"');
    expect(c.html).toContain(
      `href="https://wikicook.fr/fr/desabonnement?j=${JETON}&amp;t=signalement"`,
    );
    expect(c.texte).toContain(`https://wikicook.fr/fr/desabonnement?j=${JETON}&t=signalement`);
    expect(c.desabonnement).toBe(
      `https://wikicook.fr/api/avis/desabonner?j=${JETON}&t=signalement`,
    );
  });

  it("aucune image, aucun pistage", () => {
    expect(c.html).not.toMatch(/<img|<script|utm_/i);
  });

  it("en anglais, adresses traduites", () => {
    const en = courrielSignalement({
      langue: "en",
      jeton: JETON,
      code: "#K7Q2-9XMD",
      region: "asie-du-sud",
      slug: "dal-tadka",
      titre: "Dal tadka",
      reponse: null,
    });
    expect(en.sujet).toBe("Your report #K7Q2-9XMD has been fixed");
    expect(en.html).toContain("https://wikicook.fr/en/recipes/south-asia/dal-tadka");
    expect(en.html).toContain("https://wikicook.fr/en/unsubscribe?j=");
    expect(en.html).not.toContain("Reviewer");
  });

  it("sans fiche (supprimée) : pas de bouton", () => {
    const sans = courrielSignalement({
      langue: "fr",
      jeton: JETON,
      code: "#K7Q2-9XMD",
      region: null,
      slug: null,
      titre: null,
      reponse: null,
    });
    expect(sans.html).toContain("L’erreur que vous aviez signalée est corrigée.");
    expect(sans.html).not.toContain("Voir la fiche");
  });
});

describe("e-mail « réponse à mes modifications »", () => {
  const base = {
    langue: "fr" as const,
    jeton: JETON,
    region: "asie-du-sud",
    slug: "dal-tadka",
    titre: "Dal tadka",
    motif: null,
  };

  it("publiée : lien vers la fiche", () => {
    const c = courrielProposition({ ...base, decision: "validated" });
    expect(c.sujet).toBe("Votre modification de Dal tadka est publiée");
    expect(c.html).toContain("Voir la fiche");
    expect(c.desabonnement).toContain("t=modifications");
  });

  it("question : lien vers Ma participation, avec la question", () => {
    const c = courrielProposition({ ...base, decision: "asked", motif: "Quelle source ?" });
    expect(c.sujet).toBe("Une question sur votre modification de Dal tadka");
    expect(c.html).toContain("https://wikicook.fr/fr/participation");
    expect(c.html).toContain("Quelle source ?");
  });

  it("refus en anglais", () => {
    const c = courrielProposition({
      ...base,
      langue: "en",
      decision: "refused",
      motif: "No source.",
    });
    expect(c.sujet).toBe("Your edit to Dal tadka was not accepted");
    expect(c.html).toContain("https://wikicook.fr/en/my-activity");
  });
});

describe("sécurité des e-mails", () => {
  it("échappe le texte venu des relecteurs et des fiches", () => {
    const c = courrielProposition({
      langue: "fr",
      jeton: JETON,
      decision: "refused",
      region: "asie-du-sud",
      slug: "dal-tadka",
      titre: 'Dal <script>alert("x")</script>',
      motif: '<a href="https://piege.test">clic</a>',
    });
    expect(c.html).not.toContain("<script>");
    expect(c.html).not.toContain('<a href="https://piege.test"');
    expect(c.html).toContain("&lt;a href=&quot;https://piege.test&quot;&gt;");
  });

  it("pas de retour à la ligne dans le sujet (injection d'en-tête)", () => {
    const c = courrielProposition({
      langue: "fr",
      jeton: JETON,
      decision: "validated",
      region: null,
      slug: null,
      titre: "Dal\r\nBcc: x@piege.test",
      motif: null,
    });
    expect(c.sujet).not.toMatch(/[\r\n]/);
  });

  it("refuse un faux jeton et une région inconnue", () => {
    expect(() => lienDesabonnement("pas-un-uuid", "signalement", "fr")).toThrow();
    expect(() => lienUnClic("x", "modifications")).toThrow();
    const c = courrielProposition({
      langue: "fr",
      jeton: JETON,
      decision: "validated",
      region: "../../piege",
      slug: "dal-tadka",
      titre: "Dal",
      motif: null,
    });
    expect(c.html).not.toContain("piege");
    expect(echapper(`'"<>&`)).toBe("&#39;&quot;&lt;&gt;&amp;");
  });
});
