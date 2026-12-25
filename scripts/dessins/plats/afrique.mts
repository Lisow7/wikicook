import {
  assiette,
  baton,
  bol,
  cercle,
  chou,
  coriandre,
  entre,
  feuille,
  forme,
  gouttesDHuile,
  grainsDeRiz,
  herbesHachees,
  oeuf,
  oignons,
  olive,
  ovale,
  parmi,
  pilon,
  poele,
  poisChiche,
  poser,
  poulet,
  quartierDeCitron,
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
  "couscous-aux-legumes": () => {
    // Les légumes rayonnent autour de la viande, comme on dresse le plat.
    const rayon = (degres: number, dessin: string) => poser(0, 0, degres, dessin);
    return (
      bol("#2f5aa0", "#1f3f78", "#d99a2b") +
      forme(tache(74, 0.03), "#efc968") +
      semer(210, 73, 5, (x, y) =>
        cercle(x, y, entre(1.2, 2), parmi(["#f9e09a", "#dcae48", "#fff0bd"])),
      ) +
      [0, 180]
        .map((a) =>
          rayon(
            a,
            baton(48, -7, 4, ["#e9762b", "#f8b277"], 44, 12) +
              baton(48, 7, -4, ["#ee8a37", "#f8b277"], 44, 12),
          ),
        )
        .join("") +
      [62, 242]
        .map((a) =>
          rayon(
            a,
            baton(48, -7, 4, ["#4f8f3a", "#a9d07c"], 42, 12) +
              baton(48, 7, -4, ["#cfe39c", "#ffffff"], 42, 12),
          ),
        )
        .join("") +
      chou(-32, 46, 215, 1.15) +
      chou(32, -46, 35, 1.15) +
      forme(tache(13, 0.1, 9, -7, 57), "rgba(40,15,0,.28)", 'transform="translate(1.5 3)"') +
      forme(tache(13, 0.1, 9, -7, 57), "#f6efe2") +
      trait("M-15 53Q-7 46 1 53", "#c56aa0", 3) +
      forme(tache(13, 0.1, 9, 5, -56), "rgba(40,15,0,.28)", 'transform="translate(1.5 3)"') +
      forme(tache(13, 0.1, 9, 5, -56), "#f0992e") +
      trait("M-3 -60Q4 -67 12 -60", "#fbc77d", 2.6) +
      poulet(-13, -8, "#8a4f2a", 1.5) +
      poulet(14, 0, "#7a4222", 1.45) +
      poulet(-5, 16, "#8a4f2a", 1.35) +
      [
        [52, 24],
        [40, 32],
        [54, 38],
        [-52, -24],
        [-42, -34],
        [-56, -38],
        [-48, 20],
        [48, -20],
      ]
        .map(([x, y]) => poisChiche(x!, y!))
        .join("") +
      coriandre(4, -10, 0.9) +
      coriandre(-18, 8, 0.7)
    );
  },
  thieboudienne: () => {
    const chair = "M-34 -6C-30 -26 26 -30 36 -8C42 10 26 28 2 27C-22 28 -40 14 -34 -6Z";
    return (
      assiette("#f6ead3", "#dfcba4", "#00774b") +
      forme(tache(69, 0.04), "#c4501f") +
      grainsDeRiz(190, 67, ["#e5793a", "#d9652a", "#f0965a", "#b8431a"], 5.4) +
      poser(
        -4,
        4,
        -14,
        forme(chair, "rgba(40,10,0,.32)", 'transform="translate(2 4)"') +
          forme(chair, "#7c6a5c") +
          forme(chair, "#f7ead6", 'transform="translate(0 .5) scale(.91)"') +
          trait(
            "M-24 -4C-18 -14 -8 -17 -3 -15M7 -16C17 -17 25 -12 27 -5M-22 8C-16 17 -6 20 0 19M9 19C18 17 25 12 27 6",
            "#e2c7a2",
            2.2,
          ) +
          cercle(2, 1, 5.5, "#e6d2b4") +
          cercle(2, 1, 2.6, "#b99a78") +
          forme(tache(5, 0.3, 8, -15, 1), "#3f7f35") +
          forme(tache(4, 0.3, 8, 18, 3), "#3f7f35"),
        1.05,
      ) +
      baton(-38, -36, -38, ["#ee8a37", "#f8b277"], 36, 11) +
      baton(-26, -46, -30, ["#e9762b", "#f8b277"], 34, 10) +
      baton(18, -48, 14, ["#f8f0d8", "#ffffff"], 34, 12) +
      baton(46, -26, 58, ["#d9742b", "#f2a765"], 30, 13) +
      chou(44, 28, 118, 0.95) +
      poser(
        -36,
        44,
        34,
        ovale(1.5, 3, 20, 10, "rgba(40,10,0,.3)") +
          ovale(0, 0, 20, 10, "#4c2a56") +
          ovale(1, 1, 16, 7, "#d9bd84") +
          trait("M-8 1H9", "#b8965a", 1.4),
      ) +
      forme(tache(8.5, 0.14, 8, 6, 49), "#e2551f") +
      trait("M3 45Q6 48 5 53M10 45Q9 48 11 52", "#b93a12", 1.4) +
      trait("M6 42Q6 37 11 36", "#5d7a2c", 3) +
      quartierDeCitron(28, 56, 160, ["#6ea52f", "#dcecae"])
    );
  },
  harira: () =>
    bol("#f3ead6", "#cfe0d6", "#b8541f") +
    `<circle r="88" fill="none" stroke="#00774b" stroke-width="2.6" stroke-dasharray="7 6"/>` +
    forme(tache(74, 0.03), "#cf6a2a") +
    forme(tache(52, 0.08), "#dc7d38", 'opacity=".7"') +
    semer(60, 70, 7, (x, y) =>
      ovale(x, y, 3.6, 2.6, parmi(["#7a4a22", "#8f5a2b", "#67401d"]), entre(0, 180)),
    ) +
    grainsDeRiz(26, 68, ["#f7ecd0", "#fff6df"], 10) +
    semer(7, 50, 28, (x, y) => poulet(x, y, parmi(["#7a4222", "#8a4f2a"]), 0.95)) +
    semer(15, 62, 18, (x, y) => poisChiche(x, y)) +
    gouttesDHuile(14, 68, "#f0a050", [1.4, 3.2]) +
    herbesHachees(16, 60) +
    coriandre(-4, 0, 1.1) +
    coriandre(16, -14, 0.85) +
    quartierDeCitron(48, -46, 34, undefined, 1.1),
  "doro-wat": () =>
    assiette("#f3ead6", "#dccba6", "#00774b") +
    // L'injera sert d'assiette et de cuillère.
    forme(tache(80, 0.02, 18, 2, 4), "rgba(40,20,0,.25)") +
    forme(tache(80, 0.02, 18), "#b58a5a") +
    forme(tache(77, 0.02, 18), "#cfa878") +
    semer(230, 75, 5, (x, y) =>
      cercle(x, y, entre(0.8, 1.7), parmi(["#a87c4c", "#b98e5e", "#e2c194"])),
    ) +
    forme(tache(54, 0.08), "#4f140c") +
    forme(tache(49, 0.09), "#7a2010") +
    semer(30, 44, 9, (x, y) =>
      forme(tache(entre(3, 6), 0.3, 7, x, y), parmi(["#93301a", "#651a0d", "#a8401f"])),
    ) +
    gouttesDHuile(12, 48, "#d9601f", [1.6, 3.4]) +
    pilon(-16, -20, -18, ["#8f2c14", "#c25a30", "#5a160a"], 0.98) +
    pilon(14, 22, 160, ["#8f2c14", "#c25a30", "#5a160a"], 0.98) +
    [
      [26, -16, 30],
      [-28, 18, -40],
      [4, 0, 80],
    ]
      .map(([x, y, a]) =>
        poser(
          x!,
          y!,
          a!,
          ovale(1.5, 3.5, 15, 11.5, "rgba(30,0,0,.4)") +
            ovale(0, 0, 15, 11.5, "#efdcc4") +
            ovale(-1, -1, 13.4, 10, "#fffaf0") +
            forme("M2 8C8 7 13 3 14 -2C11 3 7 6 2 8Z", "#c25a30", 'opacity=".5"') +
            ovale(-5, -4, 4, 2, "#fff", -20),
        ),
      )
      .join(""),
  koshari: () =>
    bol("#e9eef0", "#bccad0", "#cdb48a") +
    forme(tache(75, 0.02), "#ecdcb6") +
    grainsDeRiz(150, 73, ["#fff6df", "#f3e4bf", "#fffdf5"], 6) +
    semer(80, 72, 7, (x, y) =>
      ovale(x, y, 3.6, 2.6, parmi(["#7a4a22", "#8f5a2b", "#5f3a1a"]), entre(0, 180)),
    ) +
    semer(
      38,
      65,
      13,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 360),
          trait("M-8 3C-6 -6 6 -6 8 3", "#b98a3c", 8) +
            trait("M-8 3C-6 -6 6 -6 8 3", parmi(["#f6dc98", "#f0d084"]), 6) +
            trait("M-6 0C-4 -5 3 -6 5 -3", "#fffaea", 1.4),
        ),
      { vide: 26 },
    ) +
    forme(tache(37, 0.12, 13, 1, 3), "rgba(60,10,0,.35)") +
    forme(tache(37, 0.12, 13), "#a82a14") +
    forme(tache(31, 0.12, 12), "#cc4122") +
    semer(8, 27, 12, (x, y) => forme(tache(entre(2.5, 5), 0.3, 7, x, y), "#e5653c")) +
    semer(13, 64, 19, (x, y) => poisChiche(x, y), { vide: 36 }) +
    // Les oignons croustillants se posent en dernier.
    semer(30, 27, 6.5, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-9 1C-5 -7 5 -7 9 1", "rgba(40,10,0,.4)", 3.8, 'transform="translate(1 2.4)"') +
          trait("M-9 1C-5 -7 5 -7 9 1", parmi(["#7a3d16", "#a35c22", "#8f4a1a"]), 3.4),
      ),
    ),
};
