import {
  OMBRE,
  assiette,
  bol,
  cercle,
  champignon,
  des,
  entre,
  forme,
  gouttesDHuile,
  lardons,
  ovale,
  parmi,
  pave,
  poser,
  poulet,
  rondelle,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
  crepes: () =>
    assiette("#fdfaf4", "#e8e3da", "#2266a4") +
    poser(
      0,
      6,
      0,
      (
        [
          [-24, 14, -26, "#e3a34a"],
          [2, 4, 0, "#ecb35c"],
          [27, 14, 27, "#e3a34a"],
        ] as const
      )
        .map(
          ([x, y, t, k]) =>
            poser(x + 2, y + 5, t, forme("M0 40L-32 -20Q0 -46 32 -20Z", "rgba(60,30,0,.22)")) +
            poser(
              x,
              y,
              t,
              forme("M0 40L-32 -20Q0 -46 32 -20Z", k) +
                forme("M0 40L-32 -20Q-16 -33 0 -34Z", "#f3c578", 'opacity=".75"') +
                trait("M-32 -20Q0 -46 32 -20", "#b9762a", 2.6) +
                trait("M-27 -15Q0 -37 27 -15", "#cf8d3c", 1.6) +
                semer(8, 20, 7, (a, b) =>
                  cercle(a, b - 8, entre(1.5, 3.2), "#c07a2c", 'opacity=".7"'),
                ),
            ),
        )
        .join("") +
        pave(-8, 2, 16, 13, 2.5, "#b98a1c", 'opacity=".4" transform="rotate(14)"') +
        pave(-9, -2, 16, 13, 2.5, "#ffe58a", 'transform="rotate(14)"') +
        semer(34, 60, 7, (x, y) => cercle(x, y, 1.2, "#fff")),
      1.32,
    ),
  "gratin-dauphinois": () =>
    ovale(4, 8, 96, 74, OMBRE) +
    pave(-104, -14, 22, 28, 10, "#b2472e") +
    pave(82, -14, 22, 28, 10, "#b2472e") +
    ovale(0, 0, 95, 73, "#c9573a") +
    ovale(0, 0, 87, 65, "#8f3420") +
    ovale(0, 2, 84, 62, "#f4dfa6") +
    [-44, -22, 0, 22, 44]
      .map((y) => {
        const L = Math.sqrt(1 - (y / 62) ** 2) * 70;
        let s = "";
        for (let x = -L; x <= L; x += 17)
          s +=
            cercle(x + 1.5, y + 2, 15, "rgba(110,60,0,.22)") +
            cercle(x, y, 15, parmi(["#f3cf7c", "#eec063", "#f7dc98"])) +
            cercle(
              x + entre(-3, 3),
              y + entre(-3, 3),
              entre(5, 9),
              parmi(["#d9923a", "#e2a449", "#c97b29"]),
              'opacity=".6"',
            );
        return s;
      })
      .join("") +
    semer(26, 56, 9, (x, y) => cercle(x * 1.2, y * 0.85, 1.1, "#5a3414")),
  "soupe-a-l-oignon": () =>
    poser(0, 0, 0, pave(-108, -13, 30, 26, 11, "#e7dcc8") + pave(78, -13, 30, 26, 11, "#e7dcc8")) +
    bol("#f4ecdd", "#c9b592", "#7b4316") +
    semer(
      16,
      74,
      14,
      (x, y) =>
        poser(x, y, entre(0, 180), trait("M-9 0Q0 -7 9 0", parmi(["#b87732", "#c98a45"]), 3)),
      { vide: 50 },
    ) +
    (
      [
        [-24, -14, -20],
        [25, -8, 14],
        [-2, 30, 4],
      ] as const
    )
      .map(
        ([x, y, t]) =>
          poser(x + 2, y + 5, t, ovale(0, 0, 31, 22, "rgba(30,10,0,.35)")) +
          poser(x, y, t, ovale(0, 0, 31, 22, "#b8732c") + ovale(0, -1, 27, 18.5, "#e8b765")),
      )
      .join("") +
    forme(tache(47, 0.2, 13, 0, 2), "#f4c552") +
    forme(tache(38, 0.2, 11, -2, -1), "#fbdc82") +
    semer(13, 36, 14, (x, y) =>
      cercle(x, y, entre(3, 6.5), parmi(["#d2862c", "#c4721f"]), 'opacity=".7"'),
    ),
  "boeuf-bourguignon": () =>
    pave(-108, -13, 30, 26, 10, "#26323d") +
    pave(78, -13, 30, 26, 10, "#26323d") +
    bol("#34424f", "#1c262f", "#4c180f") +
    forme(tache(69, 0.05), "#652315") +
    trait("M-52 -14C-40 -50 14 -60 44 -32", "#8f3a24", 6, 'opacity=".7"') +
    (
      [
        [-28, -24, "#7d4326"],
        [20, -34, "#6d3820"],
        [40, 6, "#7d4326"],
        [6, 8, "#6d3820"],
        [-38, 18, "#7d4326"],
        [16, 44, "#6d3820"],
      ] as const
    )
      .map(([x, y, viande]) => poulet(x, y, viande, 1.35))
      .join("") +
    rondelle(-6, -48, 10, "#ee8a2b", "#c9661a", cercle(-6, -48, 3.4, "#f7b066")) +
    rondelle(-54, -8, 10, "#ee8a2b", "#c9661a", cercle(-54, -8, 3.4, "#f7b066")) +
    rondelle(-14, 36, 11, "#ee8a2b", "#c9661a", cercle(-14, 36, 3.6, "#f7b066")) +
    rondelle(50, 32, 10, "#ee8a2b", "#c9661a", cercle(50, 32, 3.4, "#f7b066")) +
    [
      [-8, -16],
      [46, -20],
      [28, 22],
      [-32, 48],
    ]
      .map(
        ([x, y]) =>
          cercle(x! + 1.5, y! + 3, 9.5, "rgba(20,5,0,.35)") +
          cercle(x!, y!, 9.5, "#f0dcb4") +
          trait(`M${x! + 1} ${y! - 7}Q${x! + 7} ${y!} ${x! + 1} ${y! + 7}`, "#d4b077", 1.4) +
          ovale(x! - 3, y! - 4, 2.6, 1.5, "#fff", -30, 'opacity=".8"'),
      )
      .join("") +
    champignon(-46, -36, 1.05) +
    champignon(24, -8, 1) +
    champignon(-14, 14, 1) +
    champignon(-4, 60, 0.95) +
    lardons(8, 60, 24),
  goulash: () =>
    bol("#f3e8d2", "#d2c09c", "#9c2a14") +
    forme(tache(70, 0.05), "#b83a1a") +
    gouttesDHuile(26, 72, "#e2682a", [1.5, 4.5]) +
    (
      [
        [-30, -22],
        [16, -38],
        [40, 2],
        [2, 6],
        [-24, 32],
        [26, 40],
      ] as const
    )
      .map(([x, y]) => poulet(x, y, parmi(["#7a3e22", "#6a331b"]), 1.15))
      .join("") +
    des(9, 60, ["#ecbd62", "#f2ca78", "#e2ab4c"], 16, 28) +
    rondelle(-52, 6, 9.5, "#f08a2c", "#cf6a18", cercle(-52, 6, 3.2, "#f9b56c")) +
    rondelle(-6, -28, 9.5, "#f08a2c", "#cf6a18", cercle(-6, -28, 3.2, "#f9b56c")) +
    rondelle(4, 54, 9.5, "#f08a2c", "#cf6a18", cercle(4, 54, 3.2, "#f9b56c")) +
    rondelle(52, 26, 9, "#f08a2c", "#cf6a18", cercle(52, 26, 3, "#f9b56c")) +
    semer(9, 62, 24, (x, y) =>
      poser(x, y, entre(0, 180), trait("M-9 0Q0 -7 9 0", parmi(["#9db83c", "#f0c534"]), 5)),
    ),
  "mousse-au-chocolat": () =>
    assiette("#f6efe4", "#ddcfba", "#9b4251") +
    cercle(3, 7, 65, "rgba(40,15,0,.28)") +
    cercle(0, 0, 63, "#e2dacd") +
    Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * 2 * Math.PI;
      return trait(
        `M${58 * Math.cos(a)} ${58 * Math.sin(a)}L${62.5 * Math.cos(a)} ${62.5 * Math.sin(a)}`,
        "#fffdf8",
        5.4,
      );
    }).join("") +
    cercle(0, 0, 59, "#fdfbf6") +
    cercle(0, 0, 55, "#cfc5b5") +
    cercle(1, 2, 53, "#4a2413") +
    forme(tache(49, 0.05), "#5e3019") +
    trait(
      "M-34 6C-36 -24 4 -42 28 -20C46 0 24 34 -2 28C-22 22 -18 -4 2 -6C14 -6 16 8 6 12",
      "#7b4526",
      9,
    ) +
    trait("M-36 3C-36 -26 4 -45 28 -23C44 -4 24 30 -2 24C-20 18 -16 -8 2 -9", "#99603a", 3) +
    semer(16, 38, 12, (x, y) => cercle(x, y, entre(1.2, 2.6), "#3a1a0d")) +
    semer(9, 30, 15, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        trait("M-8 1Q0 -5 8 1", "rgba(20,5,0,.45)", 4, 'transform="translate(1 2)"') +
          trait("M-8 1Q0 -5 8 1", "#2c130a", 3.6) +
          trait("M-5 -1Q0 -4 4 -1.5", "#8a5a3c", 1),
      ),
    ),
  "quiche-lorraine": () =>
    cercle(4, 8, 95, OMBRE) +
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * 2 * Math.PI;
      return (
        cercle(86 * Math.cos(a), 86 * Math.sin(a), 8.4, "#b06f2a") +
        cercle(85 * Math.cos(a), 85 * Math.sin(a), 6.6, "#e3ad60")
      );
    }).join("") +
    cercle(0, 0, 85, "#d3954a") +
    cercle(0, 0, 78, "#a9692a") +
    cercle(1, 1.5, 76, "#f2cb64") +
    forme(tache(66, 0.06), "#f8da83") +
    semer(20, 66, 17, (x, y) =>
      forme(
        tache(entre(6, 12), 0.25, 8, x, y),
        parmi(["#d98f35", "#e5a64a", "#c97a28"]),
        'opacity=".6"',
      ),
    ) +
    lardons(20, 66, 21) +
    semer(26, 68, 10, (x, y) => cercle(x, y, 1.1, "#5a3414")),
};
