import {
  assiette,
  bol,
  cercle,
  coriandre,
  entre,
  feuille,
  forme,
  grainsDeRiz,
  oeuf,
  oignons,
  olive,
  parmi,
  poele,
  poser,
  poulet,
  rondelle,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
  mafe: () =>
    assiette("#f3ead9", "#ddcfb6", "#994920") +
    forme(tache(58, 0.07, 12, -22, 0, 1.05), "#fffdf5") +
    grainsDeRiz(70, 50, ["#efe8d8", "#e4dac4", "#fff"], 6, { x: -24 }) +
    forme(tache(47, 0.1, 11, 24, 6, 1.1), "#8f4a1c") +
    forme(tache(42, 0.1, 11, 22, 3, 1.1), "#a85a24") +
    poulet(12, -18, "#c98343", 1.1) +
    poulet(38, 8, "#bf7638", 1.15) +
    poulet(12, 26, "#c98343") +
    rondelle(38, -20, 8, "#ee8a2b", "#d06f17") +
    rondelle(24, 8, 7.5, "#ee8a2b", "#d06f17") +
    rondelle(34, 34, 8, "#ee8a2b", "#d06f17") +
    poser(-4, 4, -50, feuille("#5f7d3a", "#3f5a22", 26)),
  chakchouka: () =>
    poele("#c23a1a") +
    forme(tache(68, 0.06), "#d64d22") +
    semer(22, 70, 15, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        trait("M-9 0Q0 -6 9 0", parmi(["#b32a14", "#e9772d", "#e6a02c"]), 5),
      ),
    ) +
    oeuf(-28, -28, 25) +
    oeuf(30, -22, 24) +
    oeuf(-20, 32, 24) +
    oeuf(34, 32, 23) +
    coriandre(2, 2, 1.1) +
    coriandre(-54, 6, 0.8) +
    coriandre(8, -54, 0.8) +
    coriandre(8, 56, 0.8),
  "riz-jollof": () =>
    assiette("#fdfaf3", "#e9e0cf", "#00774b") +
    forme(tache(62, 0.06), "#c9481a") +
    forme(tache(56, 0.08), "#dd5d22") +
    grainsDeRiz(150, 57, ["#f08a3c", "#e8702a", "#f5a254", "#c64a18"], 6) +
    semer(5, 44, 24, (x, y) =>
      poser(x, y, entre(0, 180), trait("M-10 0Q0 -8 10 0", "#a81f14", 5)),
    ) +
    rondelle(
      -30,
      -26,
      11,
      "#e4482f",
      "#b92617",
      cercle(-33, -27, 2.4, "#f6b48a") +
        cercle(-27, -28, 2.2, "#f6b48a") +
        cercle(-30, -22, 2.3, "#f6b48a"),
    ) +
    rondelle(
      -12,
      -36,
      11,
      "#e4482f",
      "#b92617",
      cercle(-15, -37, 2.4, "#f6b48a") +
        cercle(-9, -38, 2.2, "#f6b48a") +
        cercle(-12, -32, 2.3, "#f6b48a"),
    ) +
    poser(22, 16, -30, feuille("#6d8a45", "#45602a", 28)),
  "poulet-yassa": () =>
    assiette("#fbf1dc", "#e8d9ba", "#c98a1b") +
    forme(tache(66, 0.05), "#fffdf5") +
    grainsDeRiz(130, 65, ["#efe8d8", "#e4dac4", "#fff"], 6) +
    forme(tache(50, 0.12, 11, 2, 4), "#dda545", 'opacity=".8"') +
    oignons(50, 54, ["#f3d68c", "#e8bd62", "#f8e4ab", "#cf9234"]) +
    poulet(-18, -14, "#b5651f", 2.35) +
    poulet(24, 20, "#a95b1a", 2.25) +
    oignons(9, 34, ["#f8e4ab", "#f3d68c"]) +
    poser(26, -36, 20, feuille("#6d8a45", "#45602a", 29)) +
    poser(
      -36,
      36,
      -20,
      forme(tache(12, 0.14, 8, 1.5, 3), "rgba(40,15,0,.28)") +
        forme(tache(12, 0.14, 8), "#e2551f") +
        trait("M-5 -6Q0 -2 -1 7M4 -6Q3 0 5 6", "#b93a12", 1.6) +
        trait("M0 -9Q1 -14 6 -15", "#5d7a2c", 3.4),
    ),
  "tajine-poulet-citron-confit": () =>
    bol("#c4653a", "#93431f", "#c98a24") +
    forme(tache(69, 0.06), "#dba235") +
    oignons(26, 66, ["#f0cf7c", "#e6b956", "#f7e0a0"]) +
    poulet(-24, -20, "#cc8a3a", 1.75) +
    poulet(28, -14, "#c27d2e", 1.65) +
    poulet(2, 30, "#cc8a3a", 1.75) +
    olive(-48, 18) +
    olive(52, 22) +
    olive(2, -4) +
    olive(-2, -52) +
    olive(-34, 46) +
    olive(38, 48) +
    [
      [-2, -30, 30],
      [-28, 12, -40],
      [32, 12, 100],
    ]
      .map(([x, y, angle]) =>
        poser(
          x!,
          y!,
          angle!,
          trait("M-15 4Q0 -13 15 4", "rgba(60,30,0,.28)", 7, 'transform="translate(1 3)"') +
            trait("M-15 4Q0 -13 15 4", "#f2c51d", 7) +
            trait("M-13 5Q0 -9 13 5", "#fbe58a", 2.4),
        ),
      )
      .join("") +
    coriandre(-52, -20, 0.8) +
    coriandre(18, 8, 0.9) +
    coriandre(26, -44, 0.8),
};
