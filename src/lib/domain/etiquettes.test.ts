import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { lireLexique } from "@/lib/contenu/lireLexique";
import {
  attentionDe,
  bilanEtiquettes,
  joursDeGarde,
  lireConservation,
  notePour,
  pasPour,
  remplacementPour,
} from "./etiquettes";

const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));
const trouver = (slug: string) => entrees.find((e) => e.slug === slug);
const bilan = (...slugs: string[]) =>
  bilanEtiquettes(
    slugs.map((s) => ({ id: s, entree: s })),
    trouver,
    ALLERGENES,
  );

describe("bilanEtiquettes", () => {
  it("dit quel ingrédient apporte quel allergène, dans l'ordre du règlement", () => {
    const b = bilan("ghee", "garam-masala", "asa-foetida");
    expect(b.contient).toEqual([
      { allergene: "gluten", contient: ["asa-foetida"], traces: [] },
      { allergene: "lait", contient: ["ghee"], traces: [] },
    ]);
    expect(b.traces.map((a) => a.allergene)).toEqual(["celeri", "moutarde"]);
    expect(b.regime).toBe("vegetarien");
  });

  it("garde les traces d'un autre ingrédient à côté de la présence certaine", () => {
    const b = bilan("pain", "bouillon");
    expect(b.contient).toEqual([{ allergene: "gluten", contient: ["pain"], traces: ["bouillon"] }]);
  });

  it("végan seulement si tous les ingrédients le sont", () => {
    expect(bilan("ail", "cumin").regime).toBe("vegan");
    expect(bilan("ail", "poulet").regime).toBeNull();
  });

  it("un ingrédient hors lexique est signalé et bloque l'étiquette de régime", () => {
    const b = bilan("ail", "ingredient-inconnu");
    expect(b.inconnus).toEqual(["ingredient-inconnu"]);
    expect(b.regime).toBeNull();
  });
});

describe("pasPour", () => {
  it("donne les allergènes présents et les régimes qui ne conviennent pas, pas les traces", () => {
    expect(pasPour(bilan("ghee", "garam-masala", "asa-foetida"))).toBe("gluten lait vegan");
    expect(pasPour(bilan("ail", "poulet"))).toBe("vegetarien vegan");
    expect(pasPour(bilan("ail"))).toBe("");
  });

  it("un ingrédient hors lexique n'accuse pas la recette : la fiche dit de vérifier", () => {
    expect(pasPour(bilan("ail", "ingredient-inconnu"))).toBe("");
  });
});

describe("remplacementPour", () => {
  it("cherche aussi un remplacement qui convient à un régime", () => {
    expect(remplacementPour(trouver("ghee")!, "vegan", trouver)?.texte).toBe("Huile neutre");
    expect(remplacementPour(trouver("ghee")!, "vegetarien", trouver)?.texte).toBeDefined();
  });

  it("propose un remplacement dont tous les ingrédients sont connus et sans l'allergène", () => {
    expect(remplacementPour(trouver("asa-foetida")!, "gluten", trouver)?.texte).toBe(
      "1 gousse d’ail en plus",
    );
  });

  it("n'en propose pas quand il est hors lexique : la semoule contient aussi du gluten", () => {
    expect(remplacementPour(trouver("boulgour")!, "gluten", trouver)).toBeUndefined();
  });

  it("n'en propose pas quand il contient l'allergène ou peut en contenir", () => {
    // Kecap manis → sauce soja (soja et gluten) et sucre ; crème → lait entier.
    expect(remplacementPour(trouver("kecap-manis")!, "gluten", trouver)).toBeUndefined();
    expect(remplacementPour(trouver("creme")!, "lait", trouver)).toBeUndefined();
    expect(remplacementPour(trouver("beurre")!, "arachides", trouver)?.texte).toBe("Huile d’olive");
  });

  it("sinon, « ne rien mettre » quand la fiche s'en passe", () => {
    expect(remplacementPour(trouver("anchois")!, "poissons", trouver)?.texte).toBe(
      "Ne rien mettre",
    );
  });
});

describe("notePour", () => {
  it("garde la note qui parle de cet allergène, ou d'aucun en particulier", () => {
    expect(notePour(trouver("sauce-soja")!, "gluten")).toMatch(/blé/);
    expect(notePour(trouver("sauce-soja")!, "soja")).toBeUndefined();
    expect(notePour(trouver("garam-masala")!, "moutarde")).toMatch(/étiquette/);
    expect(notePour(trouver("beurre")!, "lait")).toBeUndefined();
  });
});

describe("joursDeGarde", () => {
  it.each([
    [
      ["3 jours au réfrigérateur, meilleur le lendemain.", "3 mois au congélateur, sans le riz."],
      3,
    ],
    [["1 mois au congélateur, crus.", "2 jours au réfrigérateur, cuits."], 2],
    // Une partie du plat seulement.
    [["3 jours au réfrigérateur, sans le riz."], 0],
    [["3 jours au réfrigérateur pour la sauce seule."], 0],
    [["2 jours au réfrigérateur pour la pâte crue."], 0],
    // Pas de second soir, même si un reste se garde.
    [["À manger tout de suite.", "1 jour au réfrigérateur pour les restes."], 0],
    [["2 jours au réfrigérateur.", "Il ne se réchauffe pas bien : faites-en une galette."], 0],
    [[], 0],
  ])("%j : %i", (conservation, jours) => {
    expect(joursDeGarde(conservation)).toBe(jours);
  });
});

describe("lireConservation", () => {
  it.each([
    ["3 mois au congélateur, sans le tadka.", [["congele", 3, "mois"]], "Sans le tadka."],
    [
      "3 jours au réfrigérateur\u202f; il est souvent meilleur réchauffé.",
      [["frais", 3, "jours"]],
      "Il est souvent meilleur réchauffé.",
    ],
    ["3 mois au congélateur.", [["congele", 3, "mois"]], ""],
    ["Se congèle 1 mois, en portions.", [["congele", 1, "mois"]], "En portions."],
  ])("« %s » : l'étiquette, puis seulement la suite", (texte, durees, reste) => {
    const lu = lireConservation(texte);
    expect(lu.durees.map((d) => [d.lieu, d.n, d.unite])).toEqual(durees);
    expect(lu.reste).toBe(reste);
  });

  it.each([
    [
      "La sauce seule se garde 3 jours au réfrigérateur et 3 mois au congélateur.",
      [
        ["frais", 3, "jours"],
        ["congele", 3, "mois"],
      ],
    ],
    ["Se congèle en petites portions, jusqu’à 3 mois. Remuez-le.", [["congele", 3, "mois"]]],
    ["La pâte se garde 24\u00a0h au réfrigérateur, couverte.", [["frais", 24, "heures"]]],
    ["Il se congèle mal (les pommes de terre deviennent granuleuses).", []],
    ["Mangez-le tout de suite.", []],
  ])("« %s » : le texte reste entier", (texte, durees) => {
    const lu = lireConservation(texte);
    expect(lu.durees.map((d) => [d.lieu, d.n, d.unite])).toEqual(durees);
    expect(lu.reste).toBe(texte);
  });
});

describe("attentionDe", () => {
  it.each([
    ["Des jaunes coulants sont déconseillés aux femmes enceintes.", "oeuf"],
    ["Le poisson reste cru : déconseillé aux femmes enceintes.", "cru"],
    ["The fish stays raw: not recommended for pregnant women.", "cru"],
    ["Le riz cuit laissé tiède plusieurs heures peut rendre malade.", "riz"],
    ["S’il éclate, le plat devient très fort : gardez le piment entier.", "piment"],
    ["Pour les enfants et les personnes fragiles, cuisez le steak haché à cœur.", "cuire"],
    [
      "Le reblochon est au lait cru : pour une femme enceinte, il doit être bouillant à cœur.",
      "cuire",
    ],
    ["For pregnant women, cook minced beef right through.", "cuire"],
    ["Les haricots rouges secs, crus ou mal cuits, sont toxiques.", "cuire"],
    ["Un mortier donne la meilleure texture.", null],
    ["Pour un plat sans piment fort, retirez les graines.", null],
  ])("« %s » → %s", (conseil, attendu) => expect(attentionDe(conseil)).toBe(attendu));

  it("reconnaît chaque conseil des fiches qui protège une personne fragile", () => {
    const conseils = lireFiches(join(process.cwd(), "content", "seed")).flatMap((f) => f.conseils);
    const fragiles = conseils.filter((c) => /enceinte|fragile/.test(c));
    expect(fragiles.length).toBeGreaterThan(3);
    for (const c of fragiles) expect(["oeuf", "cru", "cuire"], c).toContain(attentionDe(c));
  });
});
