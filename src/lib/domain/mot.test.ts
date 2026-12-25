import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireLexique } from "@/lib/contenu/lireLexique";
import { doseCommune, lieuxDe, nomsDuMot, saisonCourte } from "./mot";

const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));

describe("lieuxDe", () => {
  it("résume où ranger, deux étiquettes au plus", () => {
    expect(lieuxDe("Bocal bien fermé, loin des autres épices.")).toEqual(["bocal"]);
    expect(lieuxDe("Maison, 3 jours au réfrigérateur ou 3 mois au congélateur.")).toEqual([
      "frais",
      "congele",
    ]);
    expect(lieuxDe("Au placard, pot fermé, plusieurs mois.")).toEqual(["placard", "ferme"]);
    expect(lieuxDe("À l’abri de la lumière.")).toEqual([]);
    expect(entrees.every((e) => lieuxDe(e.conservation ?? "").length <= 2)).toBe(true);
  });

  it("ne dit jamais « Au frais » quand le texte dit « pas au réfrigérateur »", () => {
    expect(lieuxDe("Au frais, dans le noir et au sec. Pas au réfrigérateur.")).toEqual([
      "hors-frigo",
      "sec",
    ]);
    expect(lieuxDe("À température ambiante, jamais au réfrigérateur.")).toEqual(["hors-frigo"]);
  });

  it("parle de ce qu'on achète : le riz cru, pas le riz cuit", () => {
    expect(lieuxDe("Cru, au sec plusieurs mois. Cuit, 1 jour au réfrigérateur.")).toEqual(["sec"]);
    expect(lieuxDe("Secs, 1 an au sec ; cuits, 4 jours au réfrigérateur.")).toEqual(["sec"]);
  });
});

it("saisonCourte : une vraie saison, pas « toute l'année »", () => {
  expect(saisonCourte("De juillet à septembre.")).toBe("Juillet à septembre");
  expect(saisonCourte("D’août à mars.")).toBe("Août à mars");
  expect(saisonCourte("Toute l’année (récolte en été).")).toBeNull();
  expect(saisonCourte("Ail nouveau au printemps, ail sec toute l’année.")).toBeNull();
});

it("doseCommune : seulement si elle vaut pour tous les remplacements", () => {
  expect(doseCommune([{ pour: "1 pincée" }, {}])).toBe("1 pincée");
  expect(doseCommune([{ pour: "1 pincée" }, { pour: "2 g" }])).toBeNull();
  expect(doseCommune([{}])).toBeNull();
});

describe("nomsDuMot", () => {
  it("range les langues et les lieux à part", () => {
    expect(
      nomsDuMot([
        { texte: "hing", precision: "hindi" },
        { texte: "férule persique" },
        { texte: "zucchini", precision: "anglais, italien" },
      ]),
    ).toEqual({
      ligne: ["hing", "férule persique", "zucchini"],
      ailleurs: [
        { ou: "hindi", nom: "hing" },
        { ou: "anglais", nom: "zucchini" },
        { ou: "italien", nom: "zucchini" },
      ],
    });
  });

  it("garde à côté du nom une nuance sans laquelle il serait faux", () => {
    expect(nomsDuMot([{ texte: "comté", precision: "proche" }])).toEqual({
      ligne: ["comté (proche)"],
      ailleurs: [],
    });
    expect(nomsDuMot([{ texte: "x", precision: "marque, Afrique de l’Ouest" }]).ligne).toEqual([
      "x (marque, Afrique de l’Ouest)",
    ]);
  });
});
