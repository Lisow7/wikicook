import { describe, expect, it } from "vitest";
import { problemes } from "./verifier-verrou.mts";

const sain = {
  resolved: "https://registry.npmjs.org/zod/-/zod-4.6.7.tgz",
  integrity: "sha512-abc",
};

describe("vérification du verrou des dépendances", () => {
  it("accepte la racine et les paquets du registre avec leur empreinte", () => {
    expect(problemes({ "": {}, "node_modules/zod": sain })).toEqual([]);
  });

  it("refuse une autre adresse, même ressemblante", () => {
    for (const resolved of [
      "https://registry.npmjs.org.exemple.test/zod.tgz",
      "git+ssh://git@github.com/x/zod.git",
      "http://registry.npmjs.org/zod/-/zod-4.6.7.tgz",
      undefined,
    ])
      expect(problemes({ "node_modules/zod": { ...sain, resolved } })).toHaveLength(1);
  });

  it("refuse une empreinte absente ou faible, et un lien local", () => {
    expect(problemes({ a: { ...sain, integrity: undefined } })).toHaveLength(1);
    expect(problemes({ a: { ...sain, integrity: "sha1-abc" } })).toHaveLength(1);
    expect(problemes({ a: { link: true } })).toHaveLength(1);
  });
});
