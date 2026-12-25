import {
  OMBRE,
  assiette,
  basilic,
  bol,
  cercle,
  coriandre,
  coupelle,
  entre,
  feuille,
  forme,
  gouttesDHuile,
  momo,
  ovale,
  parmi,
  pave,
  pilon,
  piment,
  poisChiche,
  poser,
  poulet,
  quartierDeCitron,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
  "dal-tadka": () =>
    bol("#2f7f86", "#1f5f66", "#e9ab2c") +
    forme(tache(60, 0.08), "#f2bd45") +
    trait(
      "M-44 10C-40 -34 14 -50 38 -20C56 6 20 40 -8 28C-26 18 -14 -8 8 -4",
      "#c2551b",
      9,
      'opacity=".75"',
    ) +
    trait("M-44 10C-40 -34 14 -50 38 -20C56 6 20 40 -8 28", "#e2832c", 3) +
    gouttesDHuile(12, 70, "#d0651f") +
    semer(34, 62, 6, (x, y) => ovale(x, y, 2.7, 1, "#5d3512", entre(0, 180))) +
    piment(-22, -30, -24, 1.05) +
    piment(26, 30, 28, 1) +
    coriandre(34, -34) +
    coriandre(-34, 34, 1.1) +
    coriandre(4, 4, 0.9),
  "chana-masala": () =>
    bol("#d8b48a", "#a97f55", "#b4501d") +
    forme(tache(66, 0.07), "#c8652a") +
    semer(26, 68, 16.5, (x, y) => poisChiche(x, y)) +
    gouttesDHuile(8, 66, "#8f3512", [1.5, 3]) +
    coriandre(-8, -6, 1.2) +
    coriandre(20, 14, 1) +
    coriandre(-30, 24, 0.9) +
    quartierDeCitron(46, -44, 40),
  "butter-chicken": () =>
    bol("#c98a4b", "#96602b", "#c4501c") +
    forme(tache(69, 0.05), "#e07a33") +
    trait(
      "M-54 -8C-46 -50 20 -62 48 -26C64 0 44 42 4 46C-28 48 -44 24 -34 2",
      "#ec9550",
      12,
      'opacity=".7"',
    ) +
    poulet(-26, -22, "#b9561f", 1.35) +
    poulet(18, -34, "#c26026", 1.2) +
    poulet(36, 6, "#b9561f", 1.3) +
    poulet(8, 32, "#c26026", 1.35) +
    poulet(-34, 22, "#b9561f", 1.2) +
    trait(
      "M-46 -30C-18 -58 36 -48 42 -10C47 22 16 42 -12 32C-34 24 -32 -4 -12 -10C4 -14 18 0 10 12",
      "#fff3dc",
      5.4,
      'opacity=".95"',
    ) +
    gouttesDHuile(10, 66, "#f6c069", [1.5, 3.5]) +
    semer(30, 58, 8, (x, y) =>
      poser(x, y, entre(0, 180), pave(-2.6, -1.2, 5.2, 2.4, 1, parmi(["#5d7a2c", "#47611f"]))),
    ),
  naan: () => {
    // En forme de goutte, plus large en bas : la pâte s'étire quand on la pose dans la poêle.
    const pain =
      "M-4 -66C14 -68 22 -46 34 -26C48 -4 50 24 36 42C22 58 -16 60 -34 46C-50 32 -48 2 -36 -22C-26 -42 -22 -64 -4 -66Z";
    return (
      assiette("#2f6f78", "#1f525a", "#e9c46a") +
      (
        [
          [-20, -6, -34, 0.98],
          [18, 8, 22, 1.06],
        ] as const
      )
        .map(([x, y, angle, taille]) =>
          poser(
            x,
            y,
            angle,
            forme(pain, "rgba(20,10,0,.32)", 'transform="translate(3 6)"') +
              forme(pain, "#dba75c") +
              forme(pain, "#f6e2b0", 'transform="translate(0 -1) scale(.93)"') +
              semer(13, 42, 15, (u, v) => {
                const r = entre(4, 9);
                return (
                  forme(tache(r, 0.22, 9, u * 0.85, v), "#dfab63", 'opacity=".75"') +
                  forme(tache(r * 0.62, 0.3, 8, u * 0.85, v), "#a8642a", 'opacity=".8"')
                );
              }) +
              semer(16, 44, 9, (u, v) =>
                cercle(u * 0.85, v, entre(0.8, 1.8), "#b8763a", 'opacity=".8"'),
              ) +
              trait("M-30 -16Q-42 12 -32 32", "#fffbe8", 4, 'opacity=".85"'),
            taille,
          ),
        )
        .join("")
    );
  },
  "biryani-de-poulet": () =>
    bol("#c98a4b", "#96602b", "#f3dfae") +
    forme(tache(76, 0.02), "#f8ecca") +
    semer(230, 74, 5, (x, y) => {
      // Le safran ne colore qu'une partie du riz.
      const dore = Math.sin(x / 17) + Math.cos(y / 14 + x / 40) > 0.1;
      return ovale(
        x,
        y,
        5,
        1.4,
        parmi(dore ? ["#f3b52c", "#e79a1c", "#f8cc58"] : ["#fffdf5", "#efe2c2", "#fff"]),
        entre(0, 180),
      );
    }) +
    poulet(-24, -20, "#b45a22", 2) +
    poulet(26, -12, "#a34e1c", 1.85) +
    poulet(2, 28, "#b45a22", 2) +
    semer(22, 60, 11, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-8 1C-5 -6 5 -6 8 1", "rgba(40,15,0,.3)", 3.4, 'transform="translate(1 2)"') +
          trait("M-8 1C-5 -6 5 -6 8 1", parmi(["#7a3d16", "#93501f", "#5f2c0e"]), 3),
      ),
    ) +
    [
      [-52, 14],
      [44, 34],
      [2, -52],
    ]
      .map(([x, y]) =>
        poser(
          x!,
          y!,
          entre(0, 180),
          ovale(1, 2, 7, 4, "rgba(40,15,0,.3)") +
            ovale(0, 0, 7, 4, "#8ea457") +
            trait("M-5 0H5M-4 -2H4", "#647a35", 0.9),
        ),
      )
      .join("") +
    poser(44, -44, 140, feuille("#6d8a45", "#45602a", 24)) +
    basilic(-34, 36, 20, 0.75) +
    basilic(6, -4, 130, 0.8) +
    coriandre(50, 8, 0.8) +
    coriandre(-34, -48, 0.8),
  "poulet-tandoori": () => {
    const cuit = ["#c9401f", "#ec7a4a", "#8f2412"] as const;
    const brule = (x: number, y: number) =>
      semer(
        9,
        17,
        8,
        (u, v) => forme(tache(entre(2, 4.5), 0.35, 7, u, v), "#3a120a", 'opacity=".75"'),
        { x, y },
      );
    return (
      assiette("#2f6f78", "#1f525a", "#e9c46a") +
      pilon(-22, -36, -16, cuit, 1.18) +
      brule(-34, -34) +
      pilon(28, -4, 158, cuit, 1.2) +
      brule(40, -10) +
      pilon(-20, 34, 14, cuit, 1.18) +
      brule(-32, 30) +
      semer(24, 56, 8, (x, y) =>
        poser(x, y, entre(0, 180), pave(-2.6, -1.2, 5.2, 2.4, 1, parmi(["#5d7a2c", "#8aa84a"]))),
      ) +
      quartierDeCitron(44, 44, -30, undefined, 1.25) +
      quartierDeCitron(54, -46, 40, undefined, 1.1)
    );
  },
  samosas: () => {
    const triangle =
      "M0 -31Q4 -32 7 -27L33 17Q36 24 28 25L-28 25Q-36 24 -33 17L-7 -27Q-4 -32 0 -31Z";
    const samosa = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        forme(triangle, "rgba(10,20,20,.4)", 'transform="translate(2 5)"') +
          forme(triangle, "#b5702a") +
          forme(triangle, "#dda04a", 'transform="translate(-.8 -1) scale(.91)"') +
          forme("M0 -26L24 16L-4 4Z", "#ebbb6c", 'opacity=".9"') +
          trait("M0 -26L-4 4L-26 18M-4 4L26 18", "#b5702a", 1.8) +
          semer(11, 24, 8, (u, v) =>
            v < -8 && Math.abs(u) > 6
              ? ""
              : cercle(u, v, entre(1.2, 2.4), parmi(["#f4cf8c", "#b5702a"])),
          ),
      );
    return (
      assiette("#e8c65a", "#c9a236", "#a3452a") +
      samosa(-34, -30, -18) +
      samosa(30, -36, 22) +
      samosa(-40, 28, 40) +
      // Un samosa ouvert : pommes de terre et petits pois.
      poser(
        26,
        26,
        -12,
        forme(triangle, "rgba(10,20,20,.4)", 'transform="translate(3 6) scale(1.12)"') +
          forme(triangle, "#b5702a", 'transform="scale(1.12)"') +
          forme(triangle, "#f0cd8a", 'transform="scale(1)"') +
          forme(triangle, "#b98422", 'transform="translate(0 1) scale(.86)"') +
          semer(13, 21, 9.5, (u, v) =>
            v < 24 - Math.abs(u) * 0.6 && v > -20 + Math.abs(u) * 1.5
              ? poser(
                  u,
                  v,
                  entre(0, 90),
                  pave(-4, -3, 9.5, 9, 2, "rgba(60,30,0,.3)") +
                    pave(-5, -5, 9.5, 9, 2, parmi(["#f6da7c", "#f9e59c"])),
                )
              : "",
          ) +
          semer(16, 21, 8, (u, v) =>
            v < 20 && v > -18 + Math.abs(u) * 1.6
              ? cercle(u + 0.8, v + 1.6, 4, "rgba(30,40,0,.35)") +
                cercle(u, v, 4, "#6fae45") +
                cercle(u - 1.2, v - 1.4, 1.2, "#d3ebaa")
              : "",
          ),
      ) +
      coriandre(-4, -4, 1) +
      coriandre(0, 56, 0.85)
    );
  },
  momos: () =>
    // Le panier vapeur en bambou.
    cercle(4, 8, 95, OMBRE) +
    cercle(0, 0, 94, "#b5823f") +
    cercle(0, 0, 90, "#d9ab62") +
    trait("M-86 -20A88 88 0 0 1 -20 -86M86 20A88 88 0 0 1 20 86", "#f0cd8e", 3) +
    cercle(0, 0, 80, "#a87434") +
    cercle(1, 2, 77, "#e6c384") +
    Array.from({ length: 13 }, (_, i) => {
      const x = -66 + i * 11;
      const h = Math.sqrt(Math.max(0, 75 ** 2 - x ** 2));
      return trait(`M${x} ${(2 - h).toFixed(1)}V${(2 + h).toFixed(1)}`, "#c99a55", 1.6);
    }).join("") +
    Array.from({ length: 7 }, (_, i) => {
      const a = ((i / 7) * 360 - 90) * (Math.PI / 180);
      return momo(51 * Math.cos(a), 51 * Math.sin(a), 21, i * 40);
    }).join("") +
    coupelle(0, 1, 26, ["#f4ecdb", "#d9caa8", "#c8371c"]) +
    semer(9, 16, 8, (x, y) => forme(tache(entre(2, 4), 0.3, 7, x, y), "#e5653c")) +
    semer(13, 17, 5, (x, y) => ovale(x, y, 2.3, 1.3, "#fbeccb", entre(0, 180))) +
    coriandre(26, -28, 0.7) +
    coriandre(-28, 28, 0.7),
  "palak-paneer": () =>
    bol("#c98a4b", "#96602b", "#2c5a1f") +
    forme(tache(75, 0.02), "#3f7a2c") +
    forme(tache(56, 0.08), "#4f8f36", 'opacity=".8"') +
    semer(50, 70, 7, (x, y) =>
      forme(tache(entre(1.6, 3.4), 0.35, 6, x, y), parmi(["#2f6424", "#6da84a", "#356f28"])),
    ) +
    semer(14, 56, 27, (x, y) =>
      poser(
        x,
        y,
        entre(0, 90),
        pave(-9, -7, 21, 21, 3, "rgba(15,35,0,.45)") +
          pave(-11, -11, 21, 21, 3, "#dcb676") +
          pave(-11, -11, 21, 18, 3, "#fdf3dc") +
          forme(tache(5.4, 0.3, 8, 0, -2), "#d99a4a", 'opacity=".75"') +
          forme(tache(3, 0.3, 8, 5, 3), "#c5823a", 'opacity=".7"'),
      ),
    ) +
    trait(
      "M-44 -34C-14 -60 40 -46 46 -8C50 26 12 46 -16 32C-36 20 -30 -8 -8 -10C8 -10 16 4 6 12",
      "#fff6e2",
      4.6,
      'opacity=".92"',
    ) +
    semer(18, 60, 11, (x, y) =>
      poser(x, y, entre(0, 180), pave(-2.6, -1.1, 5.2, 2.2, 1, "#b9742e")),
    ),
};
