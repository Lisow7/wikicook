import { describe, expect, it } from "vitest";
import { courrielMesure, lireMesure, type Mesure } from "./mesures";

const base: Mesure = {
  langue: "fr",
  nom: "Zo",
  genre: "suspension",
  motif: "publicite",
  message: null,
  titre: "Riz jollof",
  numero: 5,
  fin: new Date("2027-02-13T10:00:00Z"),
  levee: false,
  maintenue: false,
  reponse: null,
};

describe("courrielMesure", () => {
  it("envoie la lettre montrée à l'écran, sans lien de désinscription", () => {
    const c = courrielMesure(base);
    expect(c.sujet).toBe("Votre compte ne peut plus contribuer");
    expect(c.texte).toContain("jusqu’au 13 février 2027, car de la publicité");
    expect(c.texte).toContain("six mois pour contester");
    expect(c.texte).toContain("/fr/participation");
    expect(c.desabonnement).toBeNull();
  });

  it("dit le motif d'une version masquée et d'une recette retirée", () => {
    const masquee = courrielMesure({ ...base, genre: "hidden", motif: "donnees" });
    expect(masquee.texte).toContain("La version 5 de Riz jollof");
    expect(masquee.texte).toContain("données personnelles");
    const retiree = courrielMesure({ ...base, langue: "en", genre: "withdrawn", motif: "copie" });
    expect(retiree.sujet).toBe("Riz jollof is no longer online");
    expect(retiree.texte).toContain("copied text or photo");
    expect(retiree.texte).toContain("/en/my-activity");
  });

  it("n'exécute rien de ce que l'administrateur ou un auteur a écrit", () => {
    const c = courrielMesure({ ...base, genre: "warning", message: "<b>Bonjour</b> Zo" });
    expect(c.html).toContain("&lt;b&gt;Bonjour&lt;/b&gt;");
    const t = courrielMesure({ ...base, genre: "withdrawn", titre: "A\r\nBcc: x" });
    expect(t.sujet).not.toMatch(/[\r\n]/);
  });

  it("répond à une contestation, dans les deux sens", () => {
    expect(courrielMesure({ ...base, levee: true }).sujet).toBe(
      "Vous pouvez de nouveau contribuer",
    );
    const refus = courrielMesure({ ...base, maintenue: true, reponse: "Le lien vend un produit." });
    expect(refus.texte).toContain("définitive");
    expect(refus.texte).toContain("«\u00a0Le lien vend un produit.\u00a0»");
    expect(courrielMesure({ ...base, genre: "rename", motif: null }).texte).toContain("Mon compte");
  });
});

describe("lireMesure", () => {
  it("lit une ligne de la base et refuse le reste", () => {
    const lue = lireMesure({
      email: "zo@exemple.test",
      langue: "de",
      pseudo: "Zo",
      genre: "suspension",
      motif: "publicite",
      fin: "2027-02-13T10:00:00Z",
      numero: 5,
      levee: false,
      maintenue: false,
    });
    expect(lue?.a).toBe("zo@exemple.test");
    expect(lue?.mesure.langue).toBe("fr");
    expect(lue?.mesure.fin?.getUTCFullYear()).toBe(2027);
    expect(lireMesure({ email: "", genre: "suspension" })).toBeNull();
    expect(lireMesure({ email: "a@b.c", genre: "autre" })).toBeNull();
    expect(lireMesure(null)).toBeNull();
  });
});
