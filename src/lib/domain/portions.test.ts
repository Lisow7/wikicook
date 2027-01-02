import { describe, expect, it } from "vitest";
import {
  avertirTemps,
  calculerDose,
  ecrireMinutes,
  ecrireQuantite,
  facteurPortions,
  type Dose,
} from "./portions";

const dose = (quantite: number, unite: Dose["unite"], regle: Dose["regle"] = "cuisine"): Dose => ({
  quantite,
  unite,
  regle,
});

describe("facteurPortions", () => {
  it("divise les portions voulues par celles d'origine", () => {
    expect(facteurPortions(4, 6)).toBe(1.5);
    expect(facteurPortions(4, 2)).toBe(0.5);
  });

  it("accepte une seule personne", () => {
    expect(facteurPortions(4, 1)).toBe(0.25);
  });

  it("refuse les portions nulles, négatives ou décimales", () => {
    expect(() => facteurPortions(0, 4)).toThrow(RangeError);
    expect(() => facteurPortions(4, -1)).toThrow(RangeError);
    expect(() => facteurPortions(4, 2.5)).toThrow(RangeError);
  });
});

describe("calculerDose — arrondis de cuisine (CA2.2)", () => {
  it("arrondit les grammes à 5 g près au-delà de 100 g", () => {
    expect(calculerDose(dose(250, "g"), 1.5).quantite).toBe(375);
    expect(calculerDose(dose(180, "g"), 1.5).quantite).toBe(270);
    expect(calculerDose(dose(200, "g"), 0.75).quantite).toBe(150);
    expect(calculerDose(dose(130, "g"), 1.3).quantite).toBe(170); // 169 → 170
  });

  it("garde le gramme près entre 10 et 100 g", () => {
    expect(calculerDose(dose(30, "g"), 1.5).quantite).toBe(45);
    expect(calculerDose(dose(25, "g"), 1.25).quantite).toBe(31);
  });

  it("met les petites quantités au demi-gramme près, jamais à zéro", () => {
    expect(calculerDose(dose(5, "g"), 1.5).quantite).toBe(7.5);
    expect(calculerDose(dose(1, "ml"), 0.1).quantite).toBe(0.5);
  });

  it("arrondit cl au demi, kg et l à 50 près, pincées à l'entier", () => {
    expect(calculerDose(dose(20, "cl"), 1.33).quantite).toBe(26.5);
    expect(calculerDose(dose(1, "kg"), 1.33).quantite).toBe(1.35);
    expect(calculerDose(dose(1.5, "l"), 0.01).quantite).toBe(0.05);
    expect(calculerDose(dose(1, "pincee"), 0.25).quantite).toBe(1);
    expect(calculerDose(dose(2, "pincee"), 1.6).quantite).toBe(3);
    expect(calculerDose(dose(0.2, "cl"), 1).quantite).toBe(0.5);
  });

  it("met les pièces sans règle particulière au demi près", () => {
    expect(calculerDose(dose(3, "piece"), 1.4).quantite).toBe(4);
    expect(calculerDose(dose(1, "piece"), 0.1).quantite).toBe(0.5);
  });

  it("met les cuillères au quart près, jamais à zéro", () => {
    expect(calculerDose(dose(1, "c_cafe"), 1.5).quantite).toBe(1.5);
    expect(calculerDose(dose(1, "c_soupe"), 1.25).quantite).toBe(1.25);
    expect(calculerDose(dose(0.5, "c_cafe"), 0.25).quantite).toBe(0.25);
  });

  it("met les œufs et oignons en entiers ou en moitiés", () => {
    expect(calculerDose(dose(3, "piece", "entier_ou_moitie"), 1.5).quantite).toBe(4.5);
    expect(calculerDose(dose(1, "piece", "entier_ou_moitie"), 0.25).quantite).toBe(0.5);
    expect(calculerDose(dose(2, "piece", "entier_ou_moitie"), 1.3).quantite).toBe(2.5);
  });

  it("laisse levures et bicarbonate suivre exactement le calcul", () => {
    expect(calculerDose(dose(7, "g", "exact"), 1.5).quantite).toBe(10.5);
    expect(calculerDose(dose(11, "g", "exact"), 1 / 3).quantite).toBe(3.667);
  });

  it("marque sel, piment et épices fortes « à goûter »", () => {
    const sel = calculerDose(dose(1, "c_cafe", "a_gouter"), 2);
    expect(sel.aGouter).toBe(true);
    expect(sel.quantite).toBe(2);
    expect(calculerDose(dose(1, "c_cafe"), 2).aGouter).toBe(false);
  });

  it("recalcule toujours depuis l'origine, sans dérive en cascade", () => {
    const origine = dose(130, "g");
    const direct = calculerDose(origine, facteurPortions(4, 3));
    const enCascade = calculerDose(
      dose(calculerDose(origine, facteurPortions(4, 7)).quantite, "g"),
      facteurPortions(7, 3),
    );
    expect(direct.quantite).toBe(98); // 97,5 → 98
    expect(enCascade.quantite).toBe(99); // 227,5 → 230, puis 98,6 → 99
    expect(enCascade.quantite).not.toBe(direct.quantite); // preuve que la cascade dérive
  });

  it("refuse un facteur nul, négatif ou infini", () => {
    expect(() => calculerDose(dose(1, "g"), 0)).toThrow(RangeError);
    expect(() => calculerDose(dose(1, "g"), -2)).toThrow(RangeError);
    expect(() => calculerDose(dose(1, "g"), Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("avertirTemps", () => {
  it("avertit au-delà de ×2 et sous ×½ seulement", () => {
    expect(avertirTemps(2)).toBe(false);
    expect(avertirTemps(0.5)).toBe(false);
    expect(avertirTemps(2.5)).toBe(true);
    expect(avertirTemps(0.25)).toBe(true);
  });
});

describe("ecrireQuantite", () => {
  it("relie l'entier et la fraction par un mot, sans coupure possible", () => {
    expect(ecrireQuantite(0.25, "c_cafe", "fr")).toBe("¼");
    expect(ecrireQuantite(1.5, "piece", "fr")).toBe("1\u00a0et\u00a0½");
    expect(ecrireQuantite(2.75, "c_soupe", "en")).toBe("2\u00a0and\u00a0¾");
  });

  it("écrit en décimales ce qui se pèse ou se verse, selon la langue", () => {
    expect(ecrireQuantite(3, "piece", "fr")).toBe("3");
    expect(ecrireQuantite(1.5, "kg", "fr")).toBe("1,5");
    expect(ecrireQuantite(10.5, "cl", "en")).toBe("10.5");
    expect(ecrireQuantite(3.667, "g", "fr")).toBe("3,667");
  });
});

describe("ecrireMinutes", () => {
  it("passe aux heures dès 60 min : « 720 min » ne parle à personne", () => {
    expect([40, 60, 65, 720].map(ecrireMinutes)).toEqual(["40 min", "1 h", "1 h 05", "12 h"]);
  });
});
