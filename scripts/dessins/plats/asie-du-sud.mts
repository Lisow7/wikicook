import {
  assiette,
  basilic,
  bol,
  cercle,
  coriandre,
  entre,
  feuille,
  forme,
  gouttesDHuile,
  ovale,
  parmi,
  pave,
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
};
