import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { entreeDe } from "@/lib/contenu/schema";
import { lireLexique } from "@/lib/contenu/lireLexique";
import {
  attentionDe,
  bilanEtiquettes,
  joursDeGarde,
  lireConservation,
  notePour,
  pasPour,
  remplacementPour,
  remplacementSansAlcool,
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

  it("dans tout le lexique, ne propose jamais un ingrédient inconnu ou qui ne convient pas", () => {
    const essais = entrees.flatMap((e) =>
      ([...ALLERGENES, "vegan", "vegetarien"] as const).map((evite) => ({
        evite,
        par: remplacementPour(e, evite, trouver)?.par ?? [],
      })),
    );
    expect(essais.filter((x) => x.par.length > 0).length).toBeGreaterThan(100);
    const faux = essais.flatMap(({ evite, par }) =>
      par.filter((slug) => {
        const r = trouver(slug);
        if (!r) return true;
        if (evite === "vegan" || evite === "vegetarien") return r[evite] !== true;
        const { contient = [], peut_contenir = [] } = r.allergenes ?? {};
        return contient.includes(evite) || peut_contenir.includes(evite);
      }),
    );
    expect(faux).toEqual([]);
    // Un remplacement que le lexique ne connaît pas n'est jamais proposé.
    const ghee = trouver("ghee")!;
    const seul = { ...ghee, remplacer: [{ ...ghee.remplacer[0]!, par: ["inconnu"] }] };
    expect(remplacementPour(seul, "vegan", trouver)).toBeUndefined();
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

describe("alcool", () => {
  const fiches = lireFiches(join(process.cwd(), "content", "seed"));
  const avec = fiches.flatMap((f) => {
    const liste = f.ingredients.flatMap((g) => g.liste).filter((i) => trouver(entreeDe(i))?.alcool);
    return liste.length ? [{ f, liste }] : [];
  });

  it("le bilan nomme les ingrédients alcoolisés", () => {
    expect(bilan("ail", "vin-rouge", "mirin").alcool).toEqual(["vin-rouge", "mirin"]);
    expect(bilan("ail", "vinaigre").alcool).toEqual([]);
  });

  it("chaque recette concernée propose une version sans alcool, dans les deux langues", () => {
    expect(avec.length).toBeGreaterThanOrEqual(12);
    for (const { f, liste } of avec)
      for (const i of liste.filter((x) => !x.facultatif)) {
        const r = remplacementSansAlcool(i.nom, f.remplacer, trouver(entreeDe(i))!, trouver);
        expect(r, `${f.slug} : ${i.nom}`).toBeDefined();
        expect(r!.texte, f.slug).not.toMatch(/\b(vin (rouge|blanc)|bière|cidre)\b/);
      }
  });

  it("préfère le remplacement écrit pour le plat à celui du lexique", () => {
    const deLaFiche = [
      { de: "vin blanc", vers: "cidre brut", effet: "Plus doux." },
      { de: "vin blanc", vers: "eau et un filet de citron", effet: "Sans alcool." },
    ];
    const vin = trouver("vin-blanc")!;
    expect(remplacementSansAlcool("vin blanc sec", deLaFiche, vin, trouver)?.texte).toBe(
      "eau et un filet de citron",
    );
    expect(
      remplacementSansAlcool(
        "dry white wine",
        [{ de: "white wine", vers: "stock", effet: "Alcohol-free." }],
        vin,
        trouver,
      )?.texte,
    ).toBe("stock");
    expect(remplacementSansAlcool("mirin", [], trouver("mirin")!, trouver)?.texte).toBe(
      "Sucre et un filet de vinaigre de riz",
    );
  });
});

describe("températures", () => {
  it("toute recette de poulet donne 74 °C pour ceux qui ont une sonde", () => {
    for (const f of lireFiches(join(process.cwd(), "content", "seed"))) {
      const poulet = f.ingredients.some((g) => g.liste.some((i) => entreeDe(i) === "poulet"));
      const notes = f.temps.flatMap((t) => t.etapes.map((e) => e.note ?? "")).join("\n");
      if (poulet) expect(notes, f.slug).toMatch(/avec une sonde\s: 74\s°C/);
    }
  });
});
