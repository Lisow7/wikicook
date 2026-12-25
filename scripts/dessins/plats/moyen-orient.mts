import {
  assiette,
  bol,
  cercle,
  coriandre,
  des,
  entre,
  forme,
  grainsDeRiz,
  herbesHachees,
  ovale,
  parmi,
  poisChiche,
  poser,
  quartierDeCitron,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
  houmous: () =>
    bol("#6b7434", "#4d5422", "#e2c79a") +
    forme(tache(70, 0.04), "#ecd5ab") +
    trait(
      "M-52 12C-56 -34 -8 -60 34 -40C66 -20 56 34 14 42C-20 46 -36 12 -14 -8C4 -22 26 -6 16 10",
      "#cfae78",
      10,
    ) +
    trait(
      "M-50 9C-54 -36 -8 -62 34 -43C64 -22 54 30 14 38C-18 42 -34 10 -13 -11C4 -24 24 -9 15 7",
      "#f8e8c8",
      5,
    ) +
    forme(
      "M-36 8C-34 -24 -4 -42 26 -28C40 -20 40 -8 30 -16C6 -34 -18 -20 -22 6C-24 18 -36 20 -36 8Z",
      "#a7a02a",
      'opacity=".8"',
    ) +
    forme("M-31 4C-28 -20 -6 -32 14 -28C-6 -26 -20 -14 -25 6Z", "#d5cd5a", 'opacity=".9"') +
    semer(46, 60, 5, (x, y) => cercle(x, y, entre(0.7, 1.7), parmi(["#a4541f", "#8b4318"]))) +
    poisChiche(4, 6) +
    poisChiche(20, 14, "#eac379") +
    poisChiche(4, 23, "#eac379") +
    herbesHachees(12, 30, { x: 10, y: 12 }),
  mujaddara: () =>
    assiette("#fbf8f0", "#e6dfcf", "#626a00") +
    forme(tache(62, 0.06), "#a5834f") +
    grainsDeRiz(75, 59, ["#f0dfb8", "#e6d09f", "#fff3d4"], 7) +
    semer(
      70,
      58,
      7.5,
      (x, y) =>
        ovale(x, y, 4, 3.4, parmi(["#6d5230", "#5c4426", "#7d6238"]), entre(0, 180)) +
        cercle(x - 1, y - 1, 0.9, "#b0905c"),
    ) +
    semer(34, 36, 6, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-13 2C-8 -9 7 -10 13 1", "rgba(40,15,0,.35)", 4.4, 'transform="translate(1 2.5)"') +
          trait(
            "M-13 2C-8 -9 7 -10 13 1",
            parmi(["#8a4413", "#a85c1c", "#6e330d", "#bf7326"]),
            3.6,
          ),
      ),
    ),
  taboule: () =>
    assiette("#f7efe4", "#e2d5c0", "#9b4251") +
    forme(tache(62, 0.07), "#2f7a33") +
    semer(120, 60, 6, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        forme(
          "M-6 0C-4 -5 0 -5 1 -2C4 -5 7 -2 5 1C5 5 0 5 -1 2C-3 4 -6 3 -6 0Z",
          parmi(["#3f9440", "#57aa4a", "#2a6e2f", "#6dbb55"]),
        ),
      ),
    ) +
    semer(46, 57, 7, (x, y) => cercle(x, y, 1.7, parmi(["#f3dfae", "#e5c987"]))) +
    des(20, 54, ["#dc3b28", "#e85a40"], 8, 15) +
    des(10, 52, ["#fff"], 5, 16) +
    quartierDeCitron(48, -36, 50, undefined, 1.1),
  falafel: () =>
    assiette("#f4ecdb", "#dccfb4", "#626a00") +
    (
      [
        [-38, -34],
        [-6, -48],
        [-54, 0],
        [-22, -10],
        [-42, 34],
        [-8, 22],
        [-14, 54],
        [18, 48],
      ] as const
    )
      .map(
        ([x, y]) =>
          forme(tache(17, 0.05, 11, x + 2, y + 5), "rgba(40,15,0,.3)") +
          forme(tache(17, 0.05, 11, x, y), "#7d4418") +
          forme(tache(14.5, 0.09, 11, x - 0.8, y - 1.2), "#a3622a") +
          semer(
            14,
            13,
            4.5,
            (u, v) => cercle(u, v, entre(1, 2.2), parmi(["#c98a45", "#6b3812", "#d9a562"])),
            { x, y },
          ),
      )
      .join("") +
    // Une boulette ouverte : l'intérieur est vert d'herbes.
    forme(tache(17, 0.05, 11, 48, 28), "rgba(40,15,0,.3)") +
    forme(tache(17, 0.05, 11, 46, 23), "#7d4418") +
    forme(tache(14, 0.05, 11, 46, 23), "#9db556") +
    semer(
      20,
      12,
      4,
      (u, v) => cercle(u, v, entre(1, 2), parmi(["#6f8f35", "#c3d27f", "#4f7a2e"])),
      {
        x: 46,
        y: 23,
      },
    ) +
    cercle(35, -26, 31, "rgba(40,15,0,.25)") +
    cercle(33, -30, 30, "#4d5422") +
    cercle(33, -30, 25.5, "#6b7434") +
    cercle(33.5, -29, 23.5, "#efdfbd") +
    trait("M20 -30C20 -44 44 -46 47 -32C48 -20 30 -18 30 -28C31 -34 39 -33 38 -28", "#fbf3dd", 4) +
    coriandre(8, -26, 0.9) +
    coriandre(-28, 12, 0.9) +
    coriandre(26, 26, 0.8) +
    quartierDeCitron(48, 54, 150, undefined, 1),
};
