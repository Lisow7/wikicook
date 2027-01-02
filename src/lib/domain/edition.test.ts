import { describe, expect, it } from "vitest";
import {
  changements,
  diffMots,
  comparerTrois,
  fusionner,
  identifiant,
  renommerDose,
  type FicheJson,
} from "./edition";

const base: FicheJson = {
  titre: "Dal tadka",
  accroche: "Lentilles et beurre clarifié épicé.",
  portions: 4,
  preparation_min: 10,
  cuisson_min: 40,
  niveau: "facile",
  prix: 1,
  conseils: ["Rincer les lentilles."],
  ingredients: [
    {
      groupe: "Les lentilles",
      liste: [
        { id: "toor-dal", nom: "toor dal", quantite: 200, unite: "g" },
        { id: "eau", nom: "eau", quantite: 750, unite: "ml" },
      ],
    },
    { groupe: "Le tadka", liste: [{ id: "ghee", nom: "ghee", quantite: 1, unite: "c_soupe" }] },
  ],
  temps: [
    {
      titre: "Les lentilles",
      duree_min: 40,
      etapes: [{ texte: "Rincer {toor-dal}." }, { texte: "Cuire avec {eau}." }],
    },
    { titre: "Le tadka", duree_min: 5, etapes: [{ texte: "Chauffer {ghee}." }] },
  ],
  sources: [{ url: "https://a.example/dal", titre: "A" }],
};

const copie = (): FicheJson => structuredClone(base);
type Groupes = { groupe: string; liste: { id: string; nom: string }[] }[];
type Temps = { titre: string; etapes: { texte: string }[] }[];

describe("changements", () => {
  it("liste élément par élément ce qui a changé", () => {
    const apres = copie();
    apres.titre = "Dal tadka maison";
    (apres.ingredients as Groupes)[1]!.liste[0]!.nom = "huile neutre";
    (apres.temps as Temps)[0]!.etapes[1]!.texte = "Cuire 40 min avec {eau}.";
    apres.sources = [...(apres.sources as FicheJson[]), { url: "https://b.example", titre: "B" }];
    expect(changements(base, apres).map((c) => c.cle)).toEqual([
      "info:titre",
      "ingredient:ghee",
      "etape:1:2",
      "source:https://b.example",
    ]);
    expect(changements(base, copie())).toEqual([]);
  });
});

describe("fusion quand la fiche a changé entre-temps (F2)", () => {
  it("garde mes changements que personne d'autre n'a touchés", () => {
    const mienne = copie();
    (mienne.ingredients as Groupes)[1]!.liste[0]!.nom = "huile neutre";
    const leur = copie();
    (leur.temps as Temps)[1]!.etapes[0]!.texte = "Chauffer {ghee} à feu vif.";
    const { gardes, conflits } = comparerTrois(base, mienne, leur);
    expect(gardes.map((g) => g.cle)).toEqual(["ingredient:ghee"]);
    expect(conflits).toEqual([]);
    const f = fusionner(base, mienne, leur, {});
    expect((f.ingredients as Groupes)[1]!.liste[0]!.nom).toBe("huile neutre");
    expect((f.temps as Temps)[1]!.etapes[0]!.texte).toBe("Chauffer {ghee} à feu vif.");
  });

  it("demande un choix seulement pour ce qui a été touché des deux côtés", () => {
    const mienne = copie();
    (mienne.temps as Temps)[0]!.etapes[0]!.texte = "Rincer {toor-dal} trois fois.";
    const leur = copie();
    (leur.temps as Temps)[0]!.etapes[0]!.texte = "Rincer {toor-dal} à l’eau froide.";
    const { conflits } = comparerTrois(base, mienne, leur);
    expect(conflits.map((c) => c.cle)).toEqual(["etape:1:1"]);
    expect(
      (fusionner(base, mienne, leur, { "etape:1:1": "mienne" }).temps as Temps)[0]!.etapes[0]!
        .texte,
    ).toBe("Rincer {toor-dal} trois fois.");
    expect(
      (fusionner(base, mienne, leur, { "etape:1:1": "leur" }).temps as Temps)[0]!.etapes[0]!.texte,
    ).toBe("Rincer {toor-dal} à l’eau froide.");
    // Même changement des deux côtés : pas de conflit.
    expect(comparerTrois(base, mienne, mienne).conflits).toEqual([]);
  });

  it("ajoute, retire et range les ingrédients, étapes, temps et sources", () => {
    const mienne = copie();
    const groupes = mienne.ingredients as Groupes;
    groupes[0]!.liste.splice(1, 0, { id: "sel", nom: "sel" });
    groupes[0]!.groupe = "Lentilles";
    groupes[1]!.liste = [];
    mienne.ingredients = groupes.filter((g) => g.liste.length > 0);
    const temps = mienne.temps as Temps;
    temps[0]!.etapes.push({ texte: "Saler avec {sel}." });
    temps[0]!.titre = "Lentilles";
    temps[1]!.etapes = [];
    temps.push({ titre: "Servir", etapes: [{ texte: "Servir chaud." }] });
    mienne.sources = [{ url: "https://b.example", titre: "B" }];
    delete mienne.conseils;
    mienne.portions = 6;

    const leur = copie();
    const f = fusionner(base, mienne, leur, {});
    const g = f.ingredients as Groupes;
    expect(g.map((x) => x.groupe)).toEqual(["Lentilles"]);
    expect(g[0]!.liste.map((i) => i.id)).toEqual(["toor-dal", "sel", "eau"]);
    const t = f.temps as Temps;
    expect(t.map((x) => x.titre)).toEqual(["Lentilles", "Servir"]);
    expect(t[0]!.etapes.map((e) => e.texte)).toEqual([
      "Rincer {toor-dal}.",
      "Cuire avec {eau}.",
      "Saler avec {sel}.",
    ]);
    expect(f.sources).toEqual([{ url: "https://b.example", titre: "B" }]);
    expect(f.conseils).toBeUndefined();
    expect(f.portions).toBe(6);
  });

  describe("étapes ajoutées ou retirées", () => {
    const avec = (titre: string, ...temps: string[][]): FicheJson => ({
      ...copie(),
      titre,
      temps: temps.map((etapes, i) => ({
        titre: `T${i + 1}`,
        duree_min: 5,
        etapes: etapes.map((texte) => ({ texte })),
      })),
    });
    const textes = (f: FicheJson) => (f.temps as Temps).map((t) => t.etapes.map((e) => e.texte));
    const depart = avec("Avant", ["a", "b", "c", "d"], ["e", "f"]);

    it("retire exactement les étapes que j'ai retirées", () => {
      const leur = avec("Après", ["a", "b", "c", "d"], ["e", "f"]);
      for (const restantes of [
        [
          ["a", "d"],
          ["e", "f"],
        ],
        [
          ["a", "b"],
          ["e", "f"],
        ],
        [["b"], ["f"]],
        [["a", "b", "c", "d"]],
      ]) {
        const f = fusionner(depart, avec("Avant", ...restantes), leur, {});
        expect(textes(f)).toEqual(restantes);
        expect(f.titre).toBe("Après");
      }
    });

    it("garde les étapes retirées par l'autre quand je n'y ai pas touché", () => {
      const f = fusionner(
        depart,
        avec("Le mien", ["a", "b", "c", "d"], ["e", "f"]),
        avec("Avant", ["a", "d"], ["e", "f"]),
        {},
      );
      expect(textes(f)).toEqual([
        ["a", "d"],
        ["e", "f"],
      ]);
      expect(f.titre).toBe("Le mien");
    });

    it("touchées des deux côtés : un seul choix, toutes les miennes ou toutes les leurs", () => {
      const mienne = avec("Avant", ["a", "c", "d"], ["e", "f"]);
      const leur = avec("Avant", ["a", "b", "c corrigé", "d"], ["e", "f"]);
      const { conflits } = comparerTrois(depart, mienne, leur);
      expect(conflits.map((c) => c.cle)).toEqual(["etapes:toutes"]);
      const choisir = (cote: "mienne" | "leur") =>
        textes(fusionner(depart, mienne, leur, { "etapes:toutes": cote }));
      expect(choisir("mienne")).toEqual([
        ["a", "c", "d"],
        ["e", "f"],
      ]);
      expect(choisir("leur")).toEqual([
        ["a", "b", "c corrigé", "d"],
        ["e", "f"],
      ]);
    });
  });

  it("met un ingrédient ajouté dans le dernier groupe si le sien a disparu", () => {
    const mienne = copie();
    (mienne.ingredients as Groupes)[1]!.liste.push({ id: "cumin", nom: "cumin" });
    const leur = copie();
    leur.ingredients = [(leur.ingredients as Groupes)[0]!];
    const f = fusionner(base, mienne, leur, { "ingredient:ghee": "leur" });
    expect((f.ingredients as Groupes).at(-1)!.liste.map((i) => i.id)).toContain("cumin");
  });
});

describe("identifiants et doses", () => {
  it("tire un identifiant du nom, sans doublon", () => {
    expect(identifiant("Huile neutre", new Set())).toBe("huile-neutre");
    expect(identifiant("Crème fraîche", new Set(["creme-fraiche"]))).toBe("creme-fraiche-2");
    expect(identifiant("!!!", new Set())).toBe("ingredient");
  });

  it("renomme ou retire une marque de dose", () => {
    expect(renommerDose("Chauffer {ghee} puis {ghee}.", "ghee", "huile-neutre")).toBe(
      "Chauffer {huile-neutre} puis {huile-neutre}.",
    );
    expect(renommerDose("Chauffer {ghee}.", "ghee", "")).toBe("Chauffer .");
  });
});

describe("diffMots", () => {
  it("barre le mot changé et garde le reste", () => {
    expect(
      diffMots(
        "Faire suer l’oignon cisellé dans le ghee.",
        "Faire suer l’oignon ciselé dans le ghee.",
      ),
    ).toEqual([
      { genre: "=", texte: "Faire suer l’oignon " },
      { genre: "-", texte: "cisellé" },
      { genre: "+", texte: "ciselé" },
      { genre: "=", texte: " dans le ghee." },
    ]);
  });
  it("gère les textes vides et identiques", () => {
    expect(diffMots("", "Nouveau")).toEqual([{ genre: "+", texte: "Nouveau" }]);
    expect(diffMots("Ancien", "")).toEqual([{ genre: "-", texte: "Ancien" }]);
    expect(diffMots("Pareil", "Pareil")).toEqual([{ genre: "=", texte: "Pareil" }]);
    expect(diffMots("", "")).toEqual([]);
  });
  it("ne calcule pas mot à mot un texte géant", () => {
    const long = "mot ".repeat(500);
    expect(diffMots(long, `${long}fin`)).toEqual([
      { genre: "-", texte: long },
      { genre: "+", texte: `${long}fin` },
    ]);
  });
});
