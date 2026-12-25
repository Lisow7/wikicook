import {
  assiette,
  bol,
  cercle,
  coriandre,
  coupelle,
  des,
  type Dessins,
  entre,
  forme,
  gouttesDHuile,
  grainsDeRiz,
  haricot,
  herbesHachees,
  laitue,
  ovale,
  parmi,
  pave,
  poisChiche,
  poser,
  poulet,
  quartierDeCitron,
  rondelle,
  semer,
  tache,
  trait,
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
  "chawarma-de-poulet": () => {
    const rouleau = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        pave(-50, -13, 92, 40, 16, "rgba(40,15,0,.3)") +
          pave(-54, -20, 92, 40, 16, "#d9a860") +
          pave(-54, -19, 90, 34, 15, "#f3d9a4") +
          semer(13, 40, 11, (u, v) =>
            Math.abs(v) > 32
              ? ""
              : forme(
                  tache(entre(2.5, 5), 0.25, 8, u - 10, v * 0.42 - 2),
                  "#b9732e",
                  'opacity=".6"',
                ),
          ) +
          trait("M-46 9C-20 15 10 14 28 10", "#c99650", 1.8) +
          // Le bout coupé montre la garniture.
          ovale(38, 0, 14, 21, "#e6bf80") +
          ovale(39, 0, 11.5, 18, "#6fae45") +
          semer(6, 14, 7, (u, v) =>
            poulet(38.5 + u * 0.5, v, parmi(["#b8662a", "#a5531f"]), 0.48),
          ) +
          ovale(41, -9, 4.5, 3.6, "#dd4a30", 20) +
          ovale(37, 10, 4.5, 3.4, "#dd4a30", -20) +
          cercle(43, 3, 3.4, "#a9ba4a") +
          trait("M33 -4Q38 1 36 7", "#fffaf0", 3),
      );
    return (
      assiette("#f4ecdb", "#dccfb4", "#626a00") +
      laitue(-32, 38, 26, 40) +
      rouleau(-8, -26, -10) +
      rouleau(-4, 20, 6) +
      coupelle(44, 52, 20, ["#4d5422", "#6b7434", "#fbf5e6"]) +
      semer(5, 12, 8, (x, y) => cercle(x, y, 1.3, "#b3452a"), { x: 44, y: 52 }) +
      [
        [-2, 58],
        [12, 64],
      ]
        .map(([x, y]) =>
          rondelle(x!, y!, 8.5, "#b5c45a", "#5f7a2a", cercle(x!, y!, 3.4, "#d5dd92")),
        )
        .join("")
    );
  },
  "baba-ganoush": () =>
    bol("#b5643c", "#86421f", "#a98f64") +
    forme(tache(75, 0.02), "#cbb489") +
    forme(tache(62, 0.05), "#d9c59c") +
    trait(
      "M-48 8C-52 -34 -6 -58 30 -42C62 -28 58 26 18 38C-16 46 -40 18 -20 -6C-8 -20 18 -12 12 6",
      "#b89f72",
      11,
    ) +
    trait("M-50 4C-53 -36 -6 -61 30 -45C52 -36 58 -14 50 8", "#ece0c0", 3.4) +
    trait("M-42 14C-46 -24 -6 -48 24 -36C50 -24 48 18 16 29", "#c9a22a", 6, 'opacity=".85"') +
    gouttesDHuile(10, 50, "#d4af38", [2, 4.4]) +
    // Un peu de peau grillée reste dans la purée.
    semer(20, 64, 13, (x, y) =>
      forme(tache(entre(1.4, 3), 0.4, 6, x, y), parmi(["#3a2a26", "#5a4436"]), 'opacity=".8"'),
    ) +
    semer(26, 60, 9, (x, y) => ovale(x, y, 2.2, 1.2, "#f3ead0", entre(0, 180))) +
    herbesHachees(20, 44, { x: -4, y: 2 }) +
    coriandre(-2, 0, 1.25) +
    coriandre(-22, 40, 0.9) +
    quartierDeCitron(44, 48, -24, undefined, 1.15),
  baklava: () => {
    const losange = "M0 -27L23 0L0 27L-23 0Z";
    const part = (x: number, y: number) =>
      forme(losange, "rgba(40,20,0,.32)", `transform="translate(${x + 2} ${y + 9})"`) +
      forme("M-23 0L0 27L23 0V8L0 35L-23 8Z", "#a8662a", `transform="translate(${x} ${y})"`) +
      forme("M-23 3L0 30L23 3V5L0 32L-23 5Z", "#7fa03c", `transform="translate(${x} ${y})"`) +
      forme(losange, "#c98436", `transform="translate(${x} ${y})"`) +
      forme(losange, "#eab75e", `transform="translate(${x} ${y - 1}) scale(.9)"`) +
      trait(
        `M${x - 14} ${y - 1}L${x} ${y - 17}M${x - 8} ${y + 6}L${x + 8} ${y - 12}M${x} ${y + 14}L${x + 14} ${y - 1}`,
        "#c98436",
        1.3,
      ) +
      trait(`M${x - 17} ${y - 2}L${x - 1} ${y - 21}`, "#fff3cc", 2.2, 'opacity=".9"') +
      semer(
        15,
        9,
        3,
        (u, v) =>
          forme(tache(entre(1.5, 2.8), 0.3, 6, u, v), parmi(["#7fa03c", "#a5bf58", "#5f8030"])),
        { x, y },
      );
    return (
      assiette("#2f6f78", "#1f525a", "#e9c46a") +
      forme(tache(60, 0.05), "#e9b34a", 'opacity=".35"') +
      [
        [0, -48],
        [-27, -17],
        [27, -17],
        [-54, 14],
        [0, 14],
        [54, 14],
        [-27, 45],
        [27, 45],
      ]
        .map(([x, y]) => part(x!, y!))
        .join("") +
      semer(
        40,
        70,
        9,
        (x, y) => forme(tache(entre(1.2, 2.4), 0.3, 6, x, y), parmi(["#8fae48", "#a5bf58"])),
        { vide: 58 },
      )
    );
  },
  "ghormeh-sabzi": () =>
    bol("#3f8fa3", "#2c6b7c", "#22380f") +
    `<circle r="88" fill="none" stroke="#e9f0ea" stroke-width="2.6" stroke-dasharray="10 5"/>` +
    forme(tache(75, 0.02), "#34521a") +
    gouttesDHuile(16, 72, "#6f8a2a", [2, 5]) +
    semer(170, 71, 5, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        pave(-3, -1.6, entre(4, 7), 3.2, 1.2, parmi(["#2c4a16", "#4a6d24", "#3c5c1c", "#5f8030"])),
      ),
    ) +
    semer(8, 54, 32, (x, y) => poulet(x, y, parmi(["#7a4a2a", "#6a3d20"]), 1.4)) +
    semer(26, 64, 15, (x, y) => haricot(x, y, parmi(["#8f1f1a", "#7a1814", "#a32c22"]), 1.2)) +
    // Les citrons noirs séchés, percés avant de mijoter.
    [
      [-40, 8],
      [22, -34],
      [18, 40],
    ]
      .map(
        ([x, y]) =>
          cercle(x! + 1.5, y! + 3.5, 13, "rgba(10,15,0,.4)") +
          forme(tache(13, 0.05, 11, x!, y!), "#3a2a1a") +
          forme(tache(10.5, 0.08, 11, x! - 1, y! - 1.4), "#5a4430") +
          trait(`M${x! - 6} ${y! + 5}Q${x! - 1} ${y! - 2} ${x! + 6} ${y! - 6}`, "#2a1c10", 1.6) +
          ovale(x! - 4, y! - 5, 3.6, 1.8, "#a38a68", -30, 'opacity=".8"') +
          cercle(x! + 3, y! + 3, 1.6, "#1c120a"),
      )
      .join("") +
    coriandre(-2, -2, 1) +
    herbesHachees(20, 60),

  kofte: () => {
    const galette = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        ovale(2, 5, 31, 15.5, "rgba(30,10,0,.35)") +
          ovale(0, 0, 31, 15.5, "#5f2c14") +
          ovale(-0.8, -1.2, 29, 13.6, "#87451f") +
          trait(
            "M-18 -9L-13 10M-7 -12L-2 12M5 -12L10 11M16 -10L20 8",
            "#32140a",
            4,
            'opacity=".85"',
          ) +
          semer(9, 24, 8, (u, v) =>
            cercle(u, v * 0.45, entre(1, 1.8), parmi(["#4d9a3f", "#c97a45"])),
          ) +
          trait("M-22 -5C-14 -11 -2 -12 6 -11", "#d99a6c", 2, 'opacity=".8"'),
      );
    return (
      assiette("#f6efe0", "#ddd0b4", "#994920") +
      // Le pain pita, en dessous.
      poser(
        -34,
        30,
        -20,
        ovale(2, 4, 40, 34, "rgba(40,15,0,.25)") +
          ovale(0, 0, 40, 34, "#d9a860") +
          ovale(-0.8, -1, 37, 31, "#f3d9a4") +
          semer(10, 28, 11, (u, v) =>
            forme(tache(entre(2.4, 5), 0.25, 8, u, v * 0.85), "#b9732e", 'opacity=".55"'),
          ),
      ) +
      galette(-24, -46, -14) +
      galette(24, -30, -10) +
      galette(-28, -14, -12) +
      galette(20, 2, -12) +
      galette(-16, 20, -8) +
      coupelle(38, 44, 25, ["#3f7f8c", "#2c5f6a", "#fbf7ec"]) +
      trait("M27 44C27 34 46 32 48 43C49 50 38 52 37 46", "#e4dcc8", 2.4) +
      semer(9, 13, 6, (x, y) => cercle(x, y, 1.3, "#c4391f"), { x: 38, y: 44 }) +
      coriandre(-52, 42, 0.95) +
      coriandre(4, 52, 0.85)
    );
  },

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
