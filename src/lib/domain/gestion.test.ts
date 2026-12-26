import { describe, expect, it } from "vitest";
import {
  A_REMPLIR,
  DUREES,
  finDe,
  finEnClair,
  lettreSuspension,
  modeleAvertissement,
  motifEnClair,
  MOTIFS_SUSPENSION,
  nomNeutre,
  rangerMesures,
  suspensionEnCours,
  type MaMesure,
} from "./gestion";

const le14janvier = new Date("2027-01-14T10:00:00Z");

describe("suspendre un compte", () => {
  it("compte les jours, ou ne finit pas", () => {
    expect(DUREES.map((d) => finDe(d, le14janvier)?.toISOString().slice(0, 10) ?? null)).toEqual([
      "2027-01-21",
      "2027-02-13",
      null,
    ]);
  });

  it("dit la date de fin à l'heure de Paris", () => {
    expect(finEnClair(new Date("2027-01-20T23:30:00Z"), "fr")).toBe("jusqu’au 21 janvier 2027");
    expect(finEnClair(new Date("2027-01-20T23:30:00Z"), "en")).toBe("until 21 January 2027");
    expect(finEnClair(null, "fr")).toBe("sans date de fin");
  });

  it("écrit la lettre avec le motif, la fin et le droit de contester", () => {
    const lettre = lettreSuspension({
      langue: "fr",
      nom: "Zo",
      motif: "publicite",
      fin: finDe(30, le14janvier),
    });
    expect(lettre).toEqual([
      "Bonjour Zo,",
      "Votre compte ne peut plus contribuer jusqu’au 13 février 2027, car de la publicité a été publiée plusieurs fois.",
      "Vous pouvez toujours lire, cuisiner et garder votre carnet. Vous avez six mois pour contester dans «\u00a0Ma participation\u00a0».",
    ]);
  });

  it("a une phrase pour chaque motif, dans les deux langues", () => {
    for (const langue of ["fr", "en"] as const)
      for (const m of MOTIFS_SUSPENSION) expect(motifEnClair(m, langue).length).toBeGreaterThan(10);
    expect(
      lettreSuspension({ langue: "en", nom: "Zo", motif: "insultes", fin: null }).join(" "),
    ).toContain("from now on, with no end date, because insulting");
  });
});

describe("avertir et renommer", () => {
  it("laisse un trou à remplir dans l'avertissement", () => {
    for (const langue of ["fr", "en"] as const)
      expect(modeleAvertissement("Zo", langue)).toContain(A_REMPLIR);
  });

  it("propose un nom neutre à quatre chiffres", () => {
    expect(nomNeutre("fr", 0)).toBe("Contributeur 1000");
    expect(nomNeutre("en", 0.9999)).toMatch(/^Contributor 9\d{3}$/);
  });
});

describe("ce que la personne voit", () => {
  const mesure = (m: Partial<MaMesure>): MaMesure => ({
    id: "1",
    genre: "warning",
    motif: null,
    message: null,
    titre: null,
    numero: null,
    le: "2027-01-01T00:00:00Z",
    fin: null,
    levee_le: null,
    lue: false,
    contestation: null,
    contestable: true,
    contestable_jusqu_au: "2027-07-01T00:00:00Z",
    reponse: null,
    repondu_le: null,
    ...m,
  });

  it("trouve la suspension en cours, pas une suspension finie ou levée", () => {
    const finie = mesure({ genre: "suspension", fin: "2027-01-10T00:00:00Z" });
    const levee = mesure({ genre: "suspension", levee_le: "2027-01-10T00:00:00Z" });
    const enCours = mesure({ genre: "suspension", fin: "2027-02-10T00:00:00Z" });
    expect(suspensionEnCours([finie, levee], le14janvier)).toBeUndefined();
    expect(suspensionEnCours([finie, enCours], le14janvier)).toBe(enCours);
    expect(suspensionEnCours([mesure({ genre: "suspension" })], le14janvier)).toBeDefined();
  });

  it("met en haut ce qui compte encore, et range le reste", () => {
    const suspension = mesure({ id: "s", genre: "suspension", lue: true });
    const lu = mesure({ id: "l", lue: true });
    const aLire = mesure({ id: "a", genre: "hidden" });
    const defait = mesure({ id: "d", genre: "rename", levee_le: "2027-01-10T00:00:00Z" });
    const { enHaut, passees } = rangerMesures([lu, aLire, suspension, defait], le14janvier);
    expect(enHaut.map((m) => m.id)).toEqual(["s", "a"]);
    expect(passees.map((m) => m.id)).toEqual(["l", "d"]);
  });
});
