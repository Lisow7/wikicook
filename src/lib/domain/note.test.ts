import { describe, expect, it } from "vitest";
import { etoilesPleines, MOTIFS_NOTE } from "./note";

describe("etoilesPleines", () => {
  it("arrondit au demi-point", () => {
    expect(etoilesPleines(4.3)).toEqual({ pleines: 4, demie: true });
    expect(etoilesPleines(4.2)).toEqual({ pleines: 4, demie: false });
    expect(etoilesPleines(4.8)).toEqual({ pleines: 5, demie: false });
  });
  it("reste entre 0 et 5", () => {
    expect(etoilesPleines(9)).toEqual({ pleines: 5, demie: false });
    expect(etoilesPleines(-1)).toEqual({ pleines: 0, demie: false });
  });
  it("garde les motifs de la base", () => {
    expect(MOTIFS_NOTE).toEqual(["facile", "dose", "temps", "epice", "long", "quantites"]);
  });
});
