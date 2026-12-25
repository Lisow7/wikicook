import { describe, expect, it } from "vitest";
import { ecrireEtat, lireEtat, tirer, voir, type Etat } from "./surprise";

const plats = [
  { slug: "dal", region: "asie-du-sud" },
  { slug: "chana", region: "asie-du-sud" },
  { slug: "mafe", region: "afrique" },
  { slug: "fondue", region: "europe" },
];
const premier = () => 0;
const dernier = () => 0.999;

describe("ce que la page retient", () => {
  it("se relit comme il a été écrit", () => {
    const etat: Etat = { envie: "frais", ici: "dal", levee: true, vus: ["mafe", "fondue"] };
    expect(lireEtat(ecrireEtat(etat))).toEqual(etat);
  });

  it("part d'une cloche posée, même devant un texte inconnu", () => {
    const depart: Etat = { envie: null, ici: "", levee: false, vus: [] };
    expect(lireEtat("")).toEqual(depart);
    expect(lireEtat("sans-gluten")).toEqual(depart);
    expect(lireEtat(ecrireEtat(depart))).toEqual(depart);
  });

  it("garde les plats vus sans doublon, le dernier à la fin", () => {
    expect(voir(["dal", "mafe"], "dal")).toEqual(["mafe", "dal"]);
    expect(voir(["dal"], "")).toEqual(["dal"]);
  });
});

describe("le tirage", () => {
  it("préfère un plat jamais vu, d'une autre région que le dernier", () => {
    expect(tirer(plats, ["dal"], "asie-du-sud", premier)?.slug).toBe("mafe");
    expect(tirer(plats, ["mafe", "fondue", "dal"], "asie-du-sud", premier)?.slug).toBe("chana");
  });

  it("recommence quand tout a été vu, sans redonner le dernier", () => {
    const vus = plats.map((p) => p.slug);
    for (const hasard of [premier, dernier])
      expect(tirer(plats, vus, "europe", hasard)?.slug).not.toBe("fondue");
  });

  it("redonne le seul plat possible, et rien s'il n'y en a pas", () => {
    expect(tirer(plats.slice(0, 1), ["dal"], "asie-du-sud")?.slug).toBe("dal");
    expect(tirer([], [])).toBeUndefined();
  });
});
