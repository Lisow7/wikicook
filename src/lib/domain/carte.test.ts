import { describe, expect, it } from "vitest";
import {
  choisir,
  combien,
  DEPART,
  lireDemande,
  nombreDeFiltres,
  repond,
  SANS_FILTRE,
  valeurs,
  type Plat,
} from "./carte";

const plat = (titre: string, reste: Partial<Plat> = {}): Plat => ({
  id: `europe/${titre.toLowerCase()}`,
  titre,
  type: "plat",
  minutes: 60,
  attente: 0,
  niveau: "facile",
  regime: null,
  pays: ["France"],
  ...reste,
});

// Déjà classées par titre, comme la page les donne.
const PLATS: Plat[] = [
  plat("Chili", { pays: ["États-Unis", "Mexique"], niveau: "moyen" }),
  plat("Crêpes", { type: "dessert", minutes: 40, regime: "vegetarien" }),
  plat("Guacamole", { type: "entree", minutes: 15, regime: "vegan", pays: ["Mexique"] }),
  plat("Mystère", { minutes: 40, pays: [] }),
  plat("Oyakodon", { minutes: 25, pays: ["Japon"] }),
];
const titres = (plats: Plat[]) => plats.map((p) => p.titre);

describe("la carte des recettes", () => {
  it("montre tout au départ, les plus rapides d'abord ; à égalité, par titre", () => {
    expect(titres(choisir(PLATS, DEPART))).toEqual([
      "Guacamole",
      "Oyakodon",
      "Crêpes",
      "Mystère",
      "Chili",
    ]);
  });

  it("trie de A à Z ou par pays ; sans pays reconnu, une recette passe après les autres", () => {
    expect(titres(choisir(PLATS, { ...DEPART, tri: "nom" }))).toEqual(titres(PLATS));
    expect(titres(choisir(PLATS, { ...DEPART, tri: "pays" }))).toEqual([
      "Chili",
      "Crêpes",
      "Oyakodon",
      "Guacamole",
      "Mystère",
    ]);
  });

  it("compte le repos : un kimchi se prépare vite, mais il attend deux jours", () => {
    const kimchi = plat("Kimchi", { minutes: 25, attente: 2880, pays: ["Corée"] });
    expect(titres(choisir([...PLATS, kimchi], { ...DEPART, temps: "30" }))).not.toContain("Kimchi");
    expect(titres(choisir([...PLATS, kimchi], DEPART)).at(-1)).toBe("Kimchi");
  });

  it("additionne les filtres", () => {
    expect(titres(choisir(PLATS, { ...DEPART, pays: "Mexique" }))).toEqual(["Guacamole", "Chili"]);
    expect(titres(choisir(PLATS, { ...DEPART, pays: "Mexique", temps: "30" }))).toEqual([
      "Guacamole",
    ]);
    expect(repond(PLATS[0]!, { ...DEPART, niveau: "facile" })).toBe(false);
    expect(repond(PLATS[0]!, { ...DEPART, type: "dessert" })).toBe(false);
  });

  it("compte une recette végane parmi les végétariennes, jamais l'inverse", () => {
    expect(combien(PLATS, DEPART, { regime: "vegetarien" })).toBe(2);
    expect(combien(PLATS, DEPART, { regime: "vegan" })).toBe(1);
  });

  it("compte ce qui resterait avec un choix à la place d'un autre", () => {
    const demande = { ...DEPART, pays: "Japon" };
    expect(combien(PLATS, demande, { pays: "Mexique" })).toBe(2);
    expect(combien(PLATS, demande, { regime: "vegan" })).toBe(0);
    expect(nombreDeFiltres(demande)).toBe(1);
    expect(nombreDeFiltres({ ...demande, ...SANS_FILTRE })).toBe(0);
  });

  it("ne propose que les valeurs qui existent, dans l'ordre", () => {
    expect(valeurs(PLATS)).toEqual({
      temps: ["30", "60"],
      regime: ["vegetarien", "vegan"],
      niveau: ["facile", "moyen"],
      pays: ["États-Unis", "France", "Japon", "Mexique"],
    });
  });

  it("relit un choix gardé et oublie ce qui n'existe pas", () => {
    const garde = { ...DEPART, type: "dessert", tri: "nom", pays: "France", regime: "vegan" };
    expect(lireDemande(JSON.stringify(garde), PLATS)).toEqual(garde);
    expect(
      lireDemande('{"type":"boisson","tri":"hasard","pays":"Atlantide","temps":30}', PLATS),
    ).toEqual(DEPART);
    for (const brut of ["", "{", "null", "3"]) expect(lireDemande(brut, PLATS)).toEqual(DEPART);
  });
});
