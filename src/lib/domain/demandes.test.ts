import { describe, expect, it } from "vitest";
import {
  CARNET_VIDE,
  demandeVisee,
  lireCarnetDemandes,
  nomValable,
  voixAffichees,
} from "./demandes";

const ARDOISE = [
  { id: "a", nom: "Phở bò", voix: 38 },
  { id: "b", nom: "Feijoada", voix: 27 },
  { id: "c", nom: "Phở gà", voix: 4 },
  { id: "d", nom: "Pho", voix: 1 },
];

describe("nomValable", () => {
  it("demande deux lettres lisibles, et 80 au plus", () => {
    expect(nomValable("Phở bò")).toBe(true);
    expect(nomValable(" x ")).toBe(false);
    expect(nomValable("!!!")).toBe(false);
    expect(nomValable("a".repeat(81))).toBe(false);
  });
});

describe("demandeVisee", () => {
  it("préfère le même nom, accents ou non", () => {
    expect(demandeVisee("PHO", ARDOISE)?.id).toBe("d");
    expect(demandeVisee("pho bo", ARDOISE)?.id).toBe("a");
  });
  it("sinon la plus demandée qui contient chaque mot tapé", () => {
    expect(demandeVisee("pho", ARDOISE.slice(0, 3))?.id).toBe("a");
    expect(demandeVisee("feijo", ARDOISE)?.id).toBe("b");
  });
  it("ne devine pas avec deux lettres, ni pour un autre plat", () => {
    expect(demandeVisee("ph", ARDOISE)).toBeUndefined();
    expect(demandeVisee("ceviche", ARDOISE)).toBeUndefined();
    expect(demandeVisee("  ", ARDOISE)).toBeUndefined();
  });
});

describe("lireCarnetDemandes", () => {
  it("relit ses voix et la demande qui attend le réseau", () => {
    const garde = {
      voix: { a: { moi: true, n: 39, le: 5 } },
      attente: { nom: "Ceviche", pays: "Pérou" },
    };
    expect(lireCarnetDemandes(JSON.stringify(garde))).toEqual(garde);
  });
  it("ignore ce qui est abîmé", () => {
    expect(lireCarnetDemandes(null)).toEqual(CARNET_VIDE);
    expect(lireCarnetDemandes("{")).toEqual(CARNET_VIDE);
    expect(lireCarnetDemandes("3")).toEqual(CARNET_VIDE);
    expect(
      lireCarnetDemandes(
        '{"voix":{"a":"x","b":null,"d":{"moi":1},"c":{"moi":false,"n":2,"le":9}},"attente":{"nom":"Pho"}}',
      ),
    ).toEqual({
      voix: { c: { moi: false, n: 2, le: 9 } },
      attente: { nom: "Pho", pays: "" },
    });
    expect(lireCarnetDemandes('{"voix":3,"attente":{"nom":"!"}}')).toEqual(CARNET_VIDE);
  });
});

describe("voixAffichees", () => {
  const c = { voix: { a: { moi: true, n: 39, le: 1000 } }, attente: null };
  it("juste après un vote, montre le nombre rendu par la base", () => {
    expect(voixAffichees(ARDOISE[0]!, c, 2000)).toBe(39);
    expect(voixAffichees(ARDOISE[1]!, c, 2000)).toBe(27);
  });
  it("plus tard, la page a rattrapé son retard", () => {
    expect(voixAffichees({ id: "a", voix: 45 }, c, 1000 + 11 * 60_000)).toBe(45);
  });
});
