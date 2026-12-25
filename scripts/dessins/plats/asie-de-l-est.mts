import {
  assiette,
  bol,
  cacahuete,
  cercle,
  champignon,
  ciboule,
  coupelle,
  entre,
  feuille,
  forme,
  grainsDeRiz,
  oeuf,
  ovale,
  parmi,
  pave,
  piment,
  poser,
  poulet,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
  oyakodon: () =>
    bol("#23344c", "#16243a", "#fbf7ec") +
    grainsDeRiz(60, 74, ["#efe8d6", "#fff", "#e6dcc6"], 7, { vide: 50 }) +
    forme(tache(63, 0.07), "#f0b431") +
    forme(tache(52, 0.16, 9), "#f8cf5c") +
    semer(5, 44, 30, (x, y) => forme(tache(entre(11, 15), 0.22, 7, x, y), "#fff6da")) +
    poulet(-24, -16, "#cf9354", 1.05) +
    poulet(20, -24, "#c88848") +
    poulet(24, 20, "#cf9354", 1.05) +
    poulet(-16, 26, "#c88848") +
    semer(7, 48, 22, (x, y) =>
      poser(x, y, entre(0, 180), trait("M-10 0Q0 -7 10 0", "#fdf0c4", 3.4)),
    ) +
    ciboule(14, 46),
  "riz-saute-aux-oeufs": () =>
    assiette("#fdfbf5", "#e6e2d6", "#2266a4") +
    forme(tache(62, 0.06), "#ecdcb4") +
    grainsDeRiz(170, 59, ["#fffaf0", "#f7edd4", "#fff", "#e2cd9c"], 5.6) +
    semer(
      13,
      50,
      20,
      (x, y) =>
        forme(tache(entre(7, 11), 0.25, 7, x + 1, y + 2), "rgba(80,40,0,.18)") +
        forme(tache(entre(7, 11), 0.25, 7, x, y), parmi(["#f7c234", "#fbd45e"])),
    ) +
    ciboule(22, 54),
  bibimbap: () =>
    bol("#3b3f45", "#25282d", "#fbf7ec") +
    grainsDeRiz(110, 74, ["#efe8d6", "#fff", "#e6dcc6"], 6) +
    // Un légume par part, comme on les range autour de l'œuf.
    [
      (x: number, y: number) =>
        poser(x, y, entre(0, 360), feuille(parmi(["#2f7a3a", "#256330"]), "#184a22", 20)),
      (x: number, y: number) =>
        poser(
          x,
          y,
          entre(-30, 30),
          trait("M-11 2L11 -2", "rgba(60,20,0,.25)", 4.2, 'transform="translate(1 2)"') +
            trait("M-11 2L11 -2", parmi(["#ee8327", "#f59c43"]), 3.6),
        ),
      (x: number, y: number) => poulet(x, y, parmi(["#6e3d22", "#7d4829", "#5c3019"]), 0.8),
      (x: number, y: number) =>
        poser(
          x,
          y,
          entre(0, 360),
          trait("M-10 2Q0 -6 8 0", "#d9cda6", 3.6, 'transform="translate(1 2)"') +
            trait("M-10 2Q0 -6 8 0", "#fbf6e4", 2.8) +
            ovale(9, 0.5, 3.2, 2.3, "#e6cc62", 20),
        ),
      (x: number, y: number) => champignon(x, y, 0.95),
    ]
      .map((piece, part) => {
        const milieu = ((part * 72 - 90) * Math.PI) / 180;
        return semer(26, 23, 6.5, piece, {
          x: 46 * Math.cos(milieu),
          y: 46 * Math.sin(milieu),
        });
      })
      .join("") +
    oeuf(0, 0, 33, "#f59a14") +
    forme(tache(9, 0.2, 8, 24, 20), "#a81b12") +
    forme(tache(6, 0.2, 8, 23, 18), "#cf3220") +
    semer(26, 60, 9, (x, y) => ovale(x, y, 2.3, 1.3, "#fbeccb", entre(0, 180))),
  gyoza: () => {
    const ravioli = "M-29 9C-31 -17 31 -17 29 9C22 17 -22 17 -29 9Z";
    return (
      assiette("#33506b", "#243c53", "#cfe0ea") +
      (
        [
          [-30, -46],
          [30, -40],
          [-42, -14],
          [18, -8],
          [-46, 19],
          [10, 25],
        ] as const
      )
        .map(([x, y]) =>
          poser(
            x,
            y,
            entre(-2, 10),
            forme(ravioli, "rgba(10,10,20,.35)", 'transform="translate(2 4)"') +
              forme(ravioli, "#f5e3bb") +
              // Le dessous doré à la poêle.
              forme("M-28 8.5C-21 16 21 16 28 8.5C19 3 -19 3 -28 8.5Z", "#c57a2c") +
              forme("M-21 10C-15 14 15 14 21 10C13 7 -13 7 -21 10Z", "#a35c1c", 'opacity=".7"') +
              trait("M-20 -5L-15 1M-11 -9L-8 -1M0 -10V-2M11 -9L8 -1M20 -5L15 1", "#d3b478", 2.2) +
              trait("M-23 -1C-18 -6 -12 -7.5 -4 -8.5", "#fffaea", 2, 'opacity=".85"'),
          ),
        )
        .join("") +
      semer(9, 52, 20, (x, y) => ciboule(1, 0, { x, y }), { y: -8 }) +
      coupelle(45, 54, 23, ["#e9eef0", "#c3ced3", "#4a2413"]) +
      semer(6, 13, 7, (x, y) => cercle(x, y, entre(1.4, 2.8), "#b9762f"), { x: 45, y: 54 })
    );
  },
  "poulet-kung-pao": () =>
    assiette("#f4f0e8", "#d9d2c3", "#2266a4") +
    forme(tache(64, 0.07), "#5a200e") +
    forme(tache(57, 0.08), "#702a12") +
    semer(17, 52, 19, (x, y) => poulet(x, y, parmi(["#c9742f", "#b96526", "#d98a42"]), 0.95)) +
    semer(17, 58, 15, (x, y) => cacahuete(x, y)) +
    piment(-30, -26, 30, 0.8) +
    piment(28, -34, 130, 0.8) +
    piment(38, 20, 60, 0.75) +
    piment(-14, 36, -20, 0.8) +
    piment(2, 0, 100, 0.75) +
    semer(13, 58, 14, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        pave(-5, -1, 11, 4.6, 2, "rgba(30,10,0,.3)") +
          pave(-6, -2.8, 11, 4.6, 2, parmi(["#5ba648", "#86bf5c", "#e4efcb"])),
      ),
    ) +
    semer(22, 58, 8, (x, y) => cercle(x, y, entre(1.2, 2), parmi(["#5b1a10", "#3a120a"]))),
};
