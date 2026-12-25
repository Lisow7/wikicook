import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lireFiches } from "./lire";
import { estDuSouci, lireSoucis, souciCherche, souciParAdresse } from "./soucis";

const brut = readFileSync("content/soucis.yaml", "utf8");
const soucis = lireSoucis(brut);
const ranges = (probleme: string) => soucis.filter((s) => estDuSouci(s, probleme)).map((s) => s.id);

describe("les soucis de « Sauver mon plat »", () => {
  it("sont douze, chacun avec sa casserole", () => {
    expect(soucis).toHaveLength(12);
    for (const { id } of soucis)
      expect(existsSync(`public/dessins/soucis/${id}.svg`), id).toBe(true);
  });

  it("refuse une adresse qui sert deux fois et une source sans https", () => {
    expect(() => lireSoucis(brut.replace("en: too-spicy", "en: too-salty"))).toThrow(/sert déjà/);
    expect(() =>
      lireSoucis(brut.replace("https://www.popsci.com", "http://www.popsci.com")),
    ).toThrow(/soucis\.yaml/);
    expect(() => lireSoucis("")).not.toThrow();
  });

  it("range les problèmes des recettes d'après leurs mots", () => {
    expect(ranges("Le dal est trop épais.")).toEqual(["epais"]);
    expect(ranges("La sauce a attaché au fond.")).toEqual(["attache"]);
    expect(ranges("C’est trop fort.")).toEqual(["piquant"]);
    expect(ranges("Il est liquide ou amer.")).toEqual(["acide", "liquide"]);
  });

  it("ne confond pas les mots qui se ressemblent", () => {
    // « détache » n'est pas « attache », un œuf trop cuit n'est pas « encore dur ».
    expect(ranges("La panure se détache.")).toEqual(["casse"]);
    expect(ranges("L’œuf est dur et caoutchouteux.")).toEqual([]);
    expect(ranges("Les tranches sont trop épaisses.")).toEqual([]);
    expect(ranges("Le plat baigne dans l’huile.")).toEqual([]);
  });

  it("chaque souci a au moins une recette du site", () => {
    const problemes = lireFiches("content/seed").flatMap((f) =>
      f.si_ca_rate.map((x) => x.probleme),
    );
    const vides = soucis.filter((s) => !problemes.some((p) => estDuSouci(s, p))).map((s) => s.id);
    expect(vides).toEqual([]);
  });

  it("reconnaît un souci dans une recherche, en français et en anglais", () => {
    expect(souciCherche(soucis, "ma sauce trop liquide")?.id).toBe("liquide");
    expect(souciCherche(soucis, "Plat BRÛLÉ")?.id).toBe("attache");
    expect(souciCherche(soucis, "too salty")?.id).toBe("sale");
    expect(souciCherche(soucis, "crème brûlée")).toBeUndefined();
    expect(souciCherche(soucis, "dal tadka")).toBeUndefined();
  });

  it("se retrouve par son adresse, dans sa langue", () => {
    expect(souciParAdresse(soucis, "fr", "trop-sale")?.id).toBe("sale");
    expect(souciParAdresse(soucis, "en", "trop-sale")).toBeUndefined();
  });
});
