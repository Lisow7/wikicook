import {
  assiette,
  basilic,
  baton,
  bol,
  cannelle,
  cercle,
  champignon,
  ciboule,
  coriandre,
  coupelle,
  crevette,
  des,
  entre,
  feuille,
  forme,
  germes,
  gouttesDHuile,
  grainsDeRiz,
  laitue,
  nouilles,
  oeuf,
  ovale,
  parmi,
  pave,
  pilon,
  piment,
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
  "curry-vert": () =>
    bol("#8a5fa8", "#6a4487", "#a9b765") +
    forme(tache(68, 0.06), "#bccb7c") +
    trait("M-50 -10C-30 -44 24 -50 44 -14", "#e9efc6", 6, 'opacity=".8"') +
    trait("M-34 38C-6 54 34 42 46 18", "#e9efc6", 5, 'opacity=".8"') +
    gouttesDHuile(12, 68, "#7f9a35", [1.5, 4]) +
    poulet(-26, -18, "#ecd6ad", 1.1) +
    poulet(22, -26, "#e6cc9f") +
    poulet(28, 20, "#ecd6ad", 1.1) +
    poulet(-22, 30, "#e6cc9f") +
    rondelle(0, 2, 11, "#eef0d2", "#7a9a3e", cercle(0, 2, 4, "#c9d29a")) +
    rondelle(-50, 8, 10, "#eef0d2", "#7a9a3e", cercle(-50, 8, 3.6, "#c9d29a")) +
    rondelle(4, 46, 10, "#eef0d2", "#7a9a3e", cercle(4, 46, 3.6, "#c9d29a")) +
    poser(46, -6, 70, trait("M-12 0Q0 -9 12 0", "#c92a1e", 6)) +
    poser(-6, -46, 10, trait("M-12 0Q0 -9 12 0", "#c92a1e", 6)) +
    poser(-12, -4, -140, feuille("#2f7a3a", "#1c5426", 27)) +
    poser(-10, -2, -80, feuille("#3a8c45", "#1c5426", 24)) +
    poser(-8, 0, -190, feuille("#2f7a3a", "#1c5426", 20)),
  "nasi-goreng": () =>
    assiette("#3d6b4a", "#2c5238", "#e9c46a") +
    forme(tache(63, 0.06), "#8a4a1c") +
    forme(tache(57, 0.07), "#a65f27") +
    grainsDeRiz(150, 58, ["#c98444", "#b86f30", "#dba266", "#8f4f20"], 6) +
    des(7, 52, ["#e3b27c"], 9, 26) +
    oeuf(6, -4, 34, "#f59a14") +
    ciboule(12, 58, { vide: 40 }) +
    rondelle(-46, 30, 13, "#e3f0c8", "#4f9448", cercle(-46, 30, 5, "#cfe3a8")) +
    rondelle(-34, 44, 13, "#e3f0c8", "#4f9448", cercle(-34, 44, 5, "#cfe3a8")) +
    rondelle(-18, 54, 13, "#e3f0c8", "#4f9448", cercle(-18, 54, 5, "#cfe3a8")) +
    piment(42, 38, -40, 0.8),
  "pad-thai": () =>
    assiette("#e9f0ea", "#c5d6c9", "#6953a0") +
    forme(tache(62, 0.06), "#cf8f4a") +
    nouilles(34, ["#eebd7d", "#e2a761", "#f5cf98"], "#a4622a") +
    semer(6, 44, 26, (x, y) =>
      forme(tache(entre(7, 10), 0.25, 7, x, y), parmi(["#f7cf4a", "#fbdc77"])),
    ) +
    des(6, 50, ["#f3dfb2", "#ebd09a"], 13, 27) +
    germes(16, 56) +
    crevette(-26, -22, 10, 1.15) +
    crevette(24, -30, 70, 1.1) +
    crevette(30, 20, 150, 1.15) +
    crevette(-16, 26, 250, 1.1) +
    semer(13, 56, 13, (x, y) =>
      poser(x, y, entre(0, 180), pave(-5.5, -1.8, 11, 3.6, 1.6, parmi(["#4c9a44", "#74b558"]))),
    ) +
    semer(26, 40, 6, (x, y) =>
      forme(tache(entre(1.8, 3.2), 0.3, 5, x, y), parmi(["#d9a35a", "#c98b41"])),
    ) +
    quartierDeCitron(54, -44, 44, ["#6ea52f", "#dcecae"], 1.1),
  "pho-bo": () =>
    bol("#f5f3ec", "#cfd5da", "#a8662a") +
    `<circle r="88" fill="none" stroke="#2f5aa0" stroke-width="2.6"/>` +
    forme(tache(74, 0.03), "#c98a42") +
    poser(
      -6,
      6,
      0,
      forme(tache(56, 0.05), "#e3cda4") + nouilles(36, ["#fffaf0", "#f6ecd8", "#fff"], "#cdb083"),
      0.9,
    ) +
    gouttesDHuile(22, 72, "#e2ab63", [1.5, 4]) +
    (
      [
        [-28, -28, -30, "#8a5138"],
        [-4, -40, 5, "#96593e"],
        [22, -34, 35, "#8a5138"],
        [38, -8, 70, "#c9716a"],
        [34, 20, 100, "#d07d74"],
      ] as const
    )
      .map(([x, y, angle, viande]) =>
        poser(
          x,
          y,
          angle,
          ovale(1.5, 3, 21, 13, "rgba(40,15,0,.3)") +
            ovale(0, 0, 21, 13, viande) +
            trait("M-13 -3Q0 -9 13 -4M-11 4Q0 -1 12 4", "#f0c9b6", 1.8, 'opacity=".75"'),
        ),
      )
      .join("") +
    germes(12, 24, { x: -40, y: 26 }) +
    ciboule(16, 56) +
    basilic(2, 26, 40, 1.1) +
    basilic(-50, -4, 160, 0.8) +
    quartierDeCitron(20, 54, 170, ["#6ea52f", "#dcecae"]),
  nems: () =>
    assiette("#f4f1ea", "#d8d3c6", "#6953a0") +
    laitue(-22, 8, 50, 20) +
    laitue(20, -28, 38, 200) +
    (
      [
        [-36, 22, -62],
        [-19, 12, -58],
        [-3, 4, -62],
        [14, -4, -57],
        [30, -13, -61],
      ] as const
    )
      .map(([x, y, angle]) =>
        poser(
          x,
          y,
          angle,
          pave(-33, -4.5, 70, 17, 7, "rgba(40,15,0,.32)") +
            pave(-35, -8.5, 70, 17, 7, "#b9671f") +
            pave(-34, -8, 67, 13, 6, "#dc9440") +
            pave(-30, -6.5, 56, 3.6, 1.8, "#f7cd8c", 'opacity=".85"') +
            trait("M-14 -8Q-9 0 -15 8M8 -8Q13 0 7 8", "#b9671f", 1.4) +
            semer(9, 26, 6, (u, v) =>
              cercle(u, v * 0.22, entre(1, 2.2), "#f0b568", 'opacity=".9"'),
            ),
        ),
      )
      .join("") +
    coupelle(40, 42, 26, ["#7d68b5", "#5b4691", "#c98436"]) +
    semer(7, 15, 9, (x, y) => cercle(x, y, 3, "#cf2a1c") + cercle(x, y, 1.5, "#f3a77f"), {
      x: 40,
      y: 42,
    }) +
    basilic(-34, -44, 30, 0.85) +
    basilic(-6, 54, 200, 0.7),
  "tom-yam-kung": () =>
    bol("#d9dde2", "#a9b0b9", "#b8401a") +
    forme(tache(74, 0.03), "#d4602a") +
    forme(tache(50, 0.08), "#e27a3c", 'opacity=".7"') +
    gouttesDHuile(34, 72, "#a82a12", [1.6, 4.6]) +
    champignon(-46, -18, 1.45) +
    champignon(34, -44, 1.4) +
    champignon(8, 50, 1.45) +
    champignon(52, 10, 1.3) +
    champignon(-6, -14, 1.3) +
    // La citronnelle, coupée en tronçons.
    [
      [-20, -50, 20],
      [46, 34, -50],
      [-50, 24, 70],
    ]
      .map(
        ([x, y, a]) =>
          baton(x!, y!, a!, ["#cfd99a", "#f3f6d8"], 34, 8) +
          poser(x!, y!, a!, trait("M-8 -3V3M2 -3V3", "#a3b36a", 1.2)),
      )
      .join("") +
    // Les feuilles de combava vont par deux.
    [
      [14, -58, 10],
      [-38, 50, 200],
    ]
      .map(([x, y, a]) =>
        poser(
          x!,
          y!,
          a!,
          feuille("#2f7a3a", "#1c5426", 19) + poser(18, 0, 0, feuille("#3a8c45", "#1c5426", 19)),
        ),
      )
      .join("") +
    crevette(-26, 6, -20, 1.7) +
    crevette(18, -18, 40, 1.65) +
    crevette(22, 24, 190, 1.65) +
    crevette(-16, 34, 130, 1.5) +
    piment(44, -16, 70, 0.6) +
    piment(-6, 16, 10, 0.6) +
    piment(-56, 4, 110, 0.55) +
    coriandre(2, -2, 0.95) +
    coriandre(-32, -34, 0.8) +
    coriandre(38, 48, 0.8),
  "rendang-de-boeuf": () =>
    assiette("#f3ead6", "#dccba6", "#6953a0") +
    forme(tache(64, 0.05, 14), "#3a1a0c") +
    forme(tache(59, 0.06, 14), "#5a2c14") +
    semer(40, 56, 8, (x, y) =>
      forme(tache(entre(3, 6), 0.35, 7, x, y), parmi(["#7a4220", "#45200d", "#8a5028"])),
    ) +
    semer(14, 48, 23, (x, y) => poulet(x, y, parmi(["#6d3819", "#7a4220", "#5f2e13"]), 1.35)) +
    // La noix de coco grillée colle à la viande.
    semer(90, 58, 5, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        pave(-2.8, -0.9, 5.6, 1.8, 0.8, parmi(["#d9a866", "#c08a48", "#efd09a"])),
      ),
    ) +
    cannelle(-34, -42, -30, 40) +
    baton(44, -34, 48, ["#cfd99a", "#f3f6d8"], 40, 8) +
    poser(
      -50,
      26,
      60,
      feuille("#2f7a3a", "#1c5426", 20) + poser(19, 0, 0, feuille("#3a8c45", "#1c5426", 20)),
    ) +
    poser(
      22,
      48,
      -20,
      feuille("#3a8c45", "#1c5426", 20) + poser(19, 0, 0, feuille("#2f7a3a", "#1c5426", 20)),
    ) +
    piment(6, -8, 30, 0.9) +
    piment(-14, 40, -30, 0.75),
  "adobo-de-poulet": () => {
    const laque = ["#7a3d17", "#c07a3a", "#4a2009"] as const;
    return (
      assiette("#e9f0ea", "#c5d6c9", "#6953a0") +
      forme(tache(35, 0.07, 13, -28, -31), "#dfe3d6") +
      forme(tache(33, 0.07, 13, -29, -33), "#fffdf5") +
      grainsDeRiz(70, 31, ["#efe8d8", "#e4dac4", "#fff"], 5.5, { x: -29, y: -33 }) +
      forme(tache(47, 0.08, 14, 12, 18), "#3a1a0a") +
      forme(tache(42, 0.09, 14, 12, 18), "#5c2c10") +
      gouttesDHuile(9, 40, "#a8662a", [1.6, 3.6]) +
      pilon(16, -8, -10, laque, 1.12) +
      pilon(16, 24, 170, laque, 1.12) +
      pilon(4, 50, -12, laque, 1.02) +
      poser(-26, 12, -36, feuille("#6d8a45", "#45602a", 27)) +
      poser(50, 46, -110, feuille("#7d9a4f", "#45602a", 25)) +
      semer(
        8,
        40,
        18,
        (x, y) =>
          poser(
            x,
            y,
            entre(0, 360),
            forme(
              "M-6 2C-5 -5 4 -6 7 0C4 5 -3 5 -6 2Z",
              "rgba(30,10,0,.4)",
              'transform="translate(1 2)"',
            ) + forme("M-6 2C-5 -5 4 -6 7 0C4 5 -3 5 -6 2Z", "#f3dcae"),
          ),
        { x: 12, y: 18 },
      ) +
      semer(
        17,
        44,
        11,
        (x, y) => cercle(x + 0.6, y + 1, 2.2, "rgba(20,5,0,.4)") + cercle(x, y, 2.1, "#1c0f0a"),
        { x: 12, y: 18 },
      )
    );
  },
};
