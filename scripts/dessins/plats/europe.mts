import {
  OMBRE,
  aneth,
  assiette,
  basilic,
  baton,
  bol,
  cercle,
  champignon,
  ciboule,
  coupelle,
  demiOeuf,
  des,
  entre,
  forme,
  gouttesDHuile,
  grelot,
  herbesHachees,
  lardons,
  moule,
  oignons,
  ovale,
  parmi,
  pave,
  pilon,
  poser,
  poulet,
  quartierDeCitron,
  quartierDeTomate,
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
  "blanquette-de-veau": () =>
    pave(-108, -13, 30, 26, 10, "#1f4d4a") +
    pave(78, -13, 30, 26, 10, "#1f4d4a") +
    bol("#2e6b66", "#1f4d4a", "#e6cf9f") +
    forme(tache(72, 0.04), "#f3e3bd") +
    trait("M-50 -20C-36 -54 18 -60 46 -30", "#fdf5dd", 7, 'opacity=".8"') +
    (
      [
        [-28, -26, 1.45],
        [18, -34, 1.35],
        [40, 6, 1.45],
        [4, 4, 1.4],
        [-38, 16, 1.4],
        [10, 42, 1.45],
      ] as const
    )
      .map(([x, y, taille]) => poulet(x, y, parmi(["#dcae86", "#d2a078"]), taille))
      .join("") +
    [
      [-4, -52, 10],
      [-56, -6, 9.5],
      [-14, 26, 11],
      [44, -22, 10],
      [36, 36, 10.5],
      [18, -10, 9],
    ]
      .map(([x, y, r]) =>
        rondelle(x!, y!, r!, "#f0913a", "#d0701f", cercle(x!, y!, r! * 0.34, "#f9bd80")),
      )
      .join("") +
    champignon(-14, -10, 1.15) +
    champignon(-34, 42, 1.15) +
    champignon(58, 18, 1.05) +
    champignon(-46, -36, 1.05) +
    champignon(24, 20, 1.1) +
    champignon(-6, 60, 1),
  "croque-monsieur": () => {
    // Coupé en deux dans la diagonale : `sens` retourne la seconde moitié, pas son épaisseur.
    const moitie = (x: number, y: number, sens: 1 | -1) => {
      const triangle = [
        [-46, 34, -46, -30],
        [-46, -38, -38, -36],
        [46, 28],
        [50, 34, 42, 36],
        [-40, 40],
        [-46, 40, -46, 34],
      ].map((p) => p.map((c) => c * sens).join(" "));
      const [a, b, c, d, e, f] = triangle;
      const trace = `M${a!.replace(/^(\S+ \S+) /, "$1L")}Q${b}L${c}Q${d}L${e}Q${f}Z`;
      return poser(
        x,
        y,
        0,
        forme(trace, "rgba(40,15,0,.3)", 'transform="translate(2 10)"') +
          forme(trace, "#b9762f", 'transform="translate(0 7)"') +
          forme(trace, "#e98f8a", 'transform="translate(0 4)"') +
          forme(trace, "#c98434") +
          forme(trace, "#f6d27e", `transform="translate(${-2 * sens} ${sens}) scale(.92)"`) +
          semer(45, 36, 7, (u, v) => {
            const [s, t] = [u - 16, v + 10];
            return t < s * 0.72 + 2 || s < -38 || t > 30
              ? ""
              : forme(
                  tache(entre(4, 8), 0.25, 8, s * sens, t * sens),
                  parmi(["#d9913a", "#c4752a", "#fbe6ab"]),
                  'opacity=".7"',
                );
          }),
      );
    };
    return assiette("#e9eef3", "#c8d3de", "#9b4251") + moitie(12, -20, -1) + moitie(-8, 14, 1);
  },
  "fish-and-chips": () => {
    const poisson =
      "M-50 4C-48 -14 -24 -19 -2 -17C20 -21 46 -13 52 2C46 18 20 19 0 16C-22 20 -46 18 -50 4Z";
    return (
      assiette("#e9eef3", "#c8d3de", "#2f5aa0") +
      poser(
        0,
        0,
        -8,
        pave(-62, -56, 126, 116, 6, "rgba(20,15,5,.18)") +
          pave(-64, -60, 126, 116, 6, "#fbf6ea") +
          trait("M-58 -46H54M-58 -34H54M-58 46H54", "#d9d0bd", 1.4),
      ) +
      semer(30, 40, 11, (x, y) =>
        baton(
          x * 1.2 + 4,
          y * 0.62 + 26,
          entre(-40, 40),
          parmi(["#f0bd52", "#e8ad3e"]) === "#f0bd52"
            ? ["#f0bd52", "#fbe09a"]
            : ["#e5a63a", "#f8d684"],
          entre(28, 38),
          9.5,
        ),
      ) +
      [
        [-6, -36, -10],
        [4, -8, -16],
      ]
        .map(([x, y, angle]) =>
          poser(
            x!,
            y!,
            angle!,
            forme(poisson, "rgba(40,15,0,.35)", 'transform="translate(2 5)"') +
              forme(poisson, "#b86f22") +
              forme(poisson, "#dd9a3c", 'transform="translate(0 -1.5) scale(.94 .9)"') +
              semer(22, 40, 8, (u, v) =>
                Math.abs(v) > 34
                  ? ""
                  : forme(
                      tache(entre(2.5, 5.5), 0.3, 8, u, v * 0.33),
                      parmi(["#f0bd62", "#c57f2a", "#f7d083"]),
                      'opacity=".85"',
                    ),
              ) +
              trait("M-38 -5C-26 -13 -8 -12 6 -12", "#fce3ae", 2.6, 'opacity=".8"'),
          ),
        )
        .join("") +
      coupelle(58, 44, 19, ["#f6f1e6", "#d9cfbd", "#7a3f16"])
    );
  },
  "gateau-au-yaourt": () => {
    // Une part de 50 degrés, tirée hors du gâteau.
    const point = (r: number, degres: number) =>
      `${(r * Math.cos((degres * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((degres * Math.PI) / 180)).toFixed(1)}`;
    const gateau = (r: number) => `M0 0L${point(r, 70)}A${r} ${r} 0 1 1 ${point(r, 20)}Z`;
    const part = (r: number) => `M0 0L${point(r, 20)}A${r} ${r} 0 0 1 ${point(r, 70)}Z`;
    return (
      assiette("#f3efe6", "#d9d2c2", "#9b4251") +
      forme(gateau(66), "rgba(40,15,0,.3)", 'transform="translate(1 7)"') +
      forme(gateau(66), "#f3dc9a", 'transform="translate(-3 2)"') +
      forme(gateau(66), "#c5822f", 'transform="translate(-4 -3)"') +
      forme(gateau(61), "#dfa04a", 'transform="translate(-5 -4)"') +
      forme(tache(45, 0.07, 12, -8, -8), "#ecb866") +
      trait("M-44 -14C-34 -26 -24 -16 -16 -26C-8 -34 4 -26 10 -34", "#b9722a", 2.2) +
      trait("M-44 -12C-34 -24 -24 -14 -16 -24C-8 -32 4 -24 10 -32", "#f8dc9c", 1.6) +
      semer(26, 50, 9, (x, y) =>
        x > 0 && y > -2 ? "" : cercle(x - 5, y - 4, entre(0.9, 1.8), "#c5822f"),
      ) +
      forme(part(64), "rgba(40,15,0,.3)", 'transform="translate(16 20)"') +
      forme(part(64), "#f3dc9a", 'transform="translate(13 14)"') +
      forme(part(64), "#c5822f", 'transform="translate(12 9)"') +
      forme(part(58), "#e3a650", 'transform="translate(13.5 9.5)"')
    );
  },
  "gaufres-de-bruxelles": () => {
    const gaufre = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        pave(-33, -47, 70, 104, 9, "rgba(40,15,0,.32)") +
          pave(-35, -52, 70, 104, 9, "#b8712a") +
          pave(-33, -50.5, 66, 99, 8, "#e7ab55") +
          [0, 1, 2]
            .flatMap((i) =>
              [0, 1, 2, 3, 4].map(
                (j) =>
                  pave(-28.5 + i * 20, -46 + j * 19, 16.5, 15.5, 3, "#a35f20") +
                  pave(-26.5 + i * 20, -42.5 + j * 19, 14.5, 12, 2.5, "#cf8c3a"),
              ),
            )
            .join("") +
          trait("M-29 -48H20", "#f9d898", 2) +
          semer(120, 50, 4, (u, v) =>
            Math.abs(u) > 31 ? "" : cercle(u, v, entre(0.9, 2.3), "#fff", 'opacity=".9"'),
          ),
      );
    return assiette("#7d9a8c", "#5f7d70", "#f3e6c8") + gaufre(-20, -4, -16) + gaufre(22, 6, 12);
  },
  "hachis-parmentier": () =>
    pave(-108, -15, 26, 30, 10, "#8a3d22") +
    pave(82, -15, 26, 30, 10, "#8a3d22") +
    ovale(4, 9, 96, 72, OMBRE) +
    ovale(0, 0, 95, 71, "#b4552f") +
    ovale(0, 0, 87, 63, "#8a3d22") +
    ovale(1, 1.5, 84, 60, "#6b2f17") +
    // La cuillère est déjà passée : la viande se voit sous la purée.
    semer(
      34,
      24,
      6,
      (x, y) => cercle(x, y, entre(2.5, 4.5), parmi(["#8a4a26", "#a3582c", "#5f2814", "#c0492a"])),
      { x: 50, y: 20 },
    ) +
    herbesHachees(5, 18, { x: 50, y: 20 }) +
    forme(
      "M-82 0C-82 -34 -44 -58 0 -58C44 -58 82 -36 82 -4C66 -6 56 -8 44 -2C30 4 24 16 26 30C27 42 30 48 36 53C24 57 12 58 0 58C-44 58 -82 34 -82 0Z",
      "#a8622a",
      'transform="translate(1.5 4)"',
    ) +
    forme(
      "M-82 0C-82 -34 -44 -58 0 -58C44 -58 82 -36 82 -4C66 -6 56 -8 44 -2C30 4 24 16 26 30C27 42 30 48 36 53C24 57 12 58 0 58C-44 58 -82 34 -82 0Z",
      "#f2cb6c",
    ) +
    // Les vagues de la fourchette, dorées sur la crête.
    [
      "M-66 -18Q-54 -30 -42 -18T-18 -18T6 -18T30 -18T54 -18",
      "M-72 -4Q-60 -16 -48 -4T-24 -4T0 -4T24 -4",
      "M-70 10Q-58 -2 -46 10T-22 10T2 10",
      "M-62 24Q-50 12 -38 24T-14 24T8 24",
      "M-48 38Q-36 26 -24 38T0 38",
      "M-50 -32Q-38 -44 -26 -32T-2 -32T22 -32T44 -32",
    ]
      .map(
        (vague) =>
          trait(vague, "#c97f2c", 5, 'opacity=".75" transform="translate(0 2.5)"') +
          trait(vague, "#fbe7ae", 3.4),
      )
      .join("") +
    semer(20, 56, 15, (x, y) =>
      x > 14 && y > -4
        ? ""
        : forme(
            tache(entre(3, 7), 0.25, 8, x * 1.2, y * 0.8),
            parmi(["#c4752a", "#d9913a"]),
            'opacity=".55"',
          ),
    ),
  "tarte-tatin": () => {
    const quartier = "M-17 8C-20 -12 20 -12 17 8C10 15 -10 15 -17 8Z";
    const pomme = (x: number, y: number, angle: number, taille = 1) =>
      poser(
        x,
        y,
        angle,
        forme(quartier, "rgba(50,15,0,.4)", 'transform="translate(1 3.5)"') +
          forme(quartier, parmi(["#c9741f", "#bf6a1a", "#d38227"])) +
          forme("M-13 6C-14 -7 14 -7 13 6C7 10 -7 10 -13 6Z", parmi(["#e9a03c", "#e2952f"])) +
          trait("M-10 -2C-6 -6 4 -6 9 -3", "#fde0a0", 2.2, 'opacity=".85"'),
        taille,
      );
    const couronne = (nombre: number, rayon: number, taille: number) =>
      Array.from({ length: nombre }, (_, i) => {
        const a = (i / nombre) * 360;
        const rad = (a * Math.PI) / 180;
        return pomme(rayon * Math.cos(rad), rayon * Math.sin(rad), a + 90, taille);
      }).join("");
    return (
      assiette("#f6efe4", "#ddcfba", "#9b4251") +
      forme(tache(77, 0.02, 18, 2, 5), "rgba(40,15,0,.3)") +
      forme(tache(77, 0.025, 18), "#c5853a") +
      forme(tache(73, 0.02, 18), "#e2ac62") +
      cercle(0, 0, 67, "#8a3f0f") +
      couronne(11, 51, 1.05) +
      couronne(6, 24, 1) +
      pomme(0, 0, 30, 0.85) +
      gouttesDHuile(9, 60, "#f7c56a", [1.5, 3])
    );
  },
  bortsch: () =>
    bol("#f6f1e6", "#dacfb9", "#7d1030") +
    `<circle r="88" fill="none" stroke="#b3261e" stroke-width="2.6" stroke-dasharray="3 5"/>` +
    forme(tache(75, 0.02), "#a3173d") +
    forme(tache(56, 0.07), "#b82349", 'opacity=".7"') +
    gouttesDHuile(24, 72, "#d9563f", [1.4, 3.6]) +
    semer(20, 66, 13, (x, y) =>
      trait(`M${x - 11} ${y}q6 -8 12 -2t11 -3`, "#e58aa0", 2.6, 'opacity=".85"'),
    ) +
    semer(24, 64, 13, (x, y) =>
      baton(x, y, entre(0, 180), ["#6d0f2c", "#c94a6c"], entre(18, 26), 6),
    ) +
    des(9, 60, ["#f0c0a4", "#eab093"], 13, 24) +
    baton(-44, -22, 40, ["#ee8a37", "#f8b277"], 22, 6) +
    baton(40, 36, -20, ["#ee8a37", "#f8b277"], 22, 6) +
    baton(44, -28, 80, ["#ee8a37", "#f8b277"], 22, 6) +
    poulet(-34, 34, "#7a3b2a", 1.2) +
    poulet(24, -46, "#7a3b2a", 1.1) +
    // La crème aigre, posée au dernier moment.
    forme(tache(25, 0.12, 11, 3, 5), "rgba(50,0,10,.35)") +
    forme(tache(25, 0.12, 11, 1, 1), "#f3dfdc") +
    forme(tache(20, 0.12, 11, 0, -1), "#fffaf5") +
    trait("M-10 -2C-8 -12 10 -12 10 -1C10 7 -2 7 -2 0", "#e8cfd0", 2.4) +
    aneth(2, 2, -30, 1.15) +
    aneth(34, 12, 60, 0.85) +
    aneth(-28, -30, 160, 0.85),
  "boulettes-suedoises": () =>
    assiette("#dfe8ee", "#b9cad6", "#2f5aa0") +
    forme(tache(60, 0.035, 16, -8, 0), "#9a6a3c") +
    forme(tache(55, 0.035, 16, -8, -1), "#c4935c") +
    trait("M-46 -16C-38 -44 0 -52 22 -34", "#dcb482", 5, 'opacity=".8"') +
    semer(
      13,
      42,
      24,
      (x, y) =>
        cercle(x + 2, y + 4.5, 13, "rgba(40,15,0,.35)") +
        forme(tache(13, 0.04, 10, x, y), "#6d3819") +
        forme(tache(11.4, 0.06, 10, x - 0.6, y - 0.9), "#8f4f27") +
        semer(5, 8, 5, (u, v) => cercle(u, v, entre(1, 2), parmi(["#6d3819", "#b0703c"])), {
          x,
          y,
        }) +
        trait(
          `M${Math.round(x - 7)} ${Math.round(y - 5)}q4 -5 9 -4`,
          "#d9a877",
          2.2,
          'opacity=".8"',
        ),
      { x: -10, y: 0 },
    ) +
    gouttesDHuile(8, 50, "#e8c79a", [1.6, 3]) +
    // La confiture d'airelles.
    forme(tache(20, 0.1, 11, 49, 34), "rgba(40,0,0,.3)", 'transform="translate(1.5 3.5)"') +
    forme(tache(20, 0.1, 11, 49, 34), "#8f1226") +
    semer(
      17,
      16,
      7.5,
      (x, y) =>
        cercle(x, y, 4.4, parmi(["#c41f33", "#a8152a", "#d8364a"])) +
        cercle(x - 1.3, y - 1.5, 1.2, "#fff", 'opacity=".7"'),
      { x: 49, y: 34 },
    ),
  "coq-au-vin": () => {
    const cuit = ["#8a3f22", "#b8663c", "#5a2212"] as const;
    return (
      pave(-108, -13, 30, 26, 10, "#a3501c") +
      pave(78, -13, 30, 26, 10, "#a3501c") +
      bol("#d4752c", "#a3501c", "#4a1218") +
      forme(tache(74, 0.03), "#641a22") +
      trait("M-54 -16C-42 -54 16 -64 48 -34", "#8f3038", 6, 'opacity=".8"') +
      pilon(-20, -30, -14, cuit, 1.12) +
      pilon(26, 4, 164, cuit, 1.15) +
      pilon(-18, 32, 12, cuit, 1.1) +
      grelot(38, -34) +
      grelot(-56, 2) +
      grelot(36, 40) +
      grelot(-4, 2) +
      grelot(-40, 52) +
      champignon(6, -56, 1.2) +
      champignon(58, 20, 1.15) +
      champignon(10, 56, 1.2) +
      champignon(-48, -46, 1.1) +
      champignon(-32, 4, 1.1) +
      rondelle(20, -34, 8.5, "#ee8a2b", "#c9661a", cercle(20, -34, 3, "#f7b066")) +
      rondelle(-60, 24, 8.5, "#ee8a2b", "#c9661a", cercle(-60, 24, 3, "#f7b066")) +
      rondelle(18, 32, 8.5, "#ee8a2b", "#c9661a", cercle(18, 32, 3, "#f7b066")) +
      lardons(9, 64, 24) +
      herbesHachees(22, 62)
    );
  },
  "escalope-viennoise": () => {
    const escalope =
      "M-58 -12C-60 -38 -30 -48 -8 -42C12 -52 48 -44 56 -20C66 4 48 22 30 32C14 46 -14 44 -30 34C-52 30 -58 10 -58 -12Z";
    return (
      assiette("#f6efe4", "#ddcfba", "#9b4251") +
      forme(escalope, "rgba(40,15,0,.32)", 'transform="translate(2 5)"') +
      forme(escalope, "#a8621f") +
      forme(escalope, "#d0893a", 'transform="translate(-.6 -1) scale(.95)"') +
      // La panure soufflée fait des vagues.
      semer(24, 46, 14, (x, y) =>
        forme(
          tache(entre(6, 12), 0.2, 9, x, y * 0.72 - 4),
          parmi(["#e5aa58", "#dc9a45", "#efc27c"]),
          'opacity=".75"',
        ),
      ) +
      trait(
        "M-42 -20C-32 -34 -16 -32 -8 -26M4 -36C18 -40 34 -34 42 -22M-38 12C-28 4 -16 8 -8 16M8 20C18 12 32 12 38 4M-14 -8C-4 -14 10 -12 18 -4",
        "#a8621f",
        2,
        'opacity=".7"',
      ) +
      trait(
        "M-42 -22C-32 -36 -16 -34 -8 -28M4 -38C18 -42 34 -36 42 -24M-38 10C-28 2 -16 6 -8 14M8 18C18 10 32 10 38 2M-14 -10C-4 -16 10 -14 18 -6",
        "#fbe3b0",
        1.8,
        'opacity=".9"',
      ) +
      semer(90, 50, 5, (x, y) =>
        cercle(x, y * 0.74 - 4, entre(0.8, 1.6), parmi(["#a8621f", "#f6d79a"])),
      ) +
      quartierDeCitron(-26, 62, -14, undefined, 1.2) +
      quartierDeCitron(16, 66, 12, undefined, 1.2)
    );
  },
  "moules-marinieres": () =>
    pave(-108, -13, 30, 26, 10, "#1b1f26") +
    pave(78, -13, 30, 26, 10, "#1b1f26") +
    bol("#2f3540", "#1b1f26", "#cdb98a") +
    forme(tache(74, 0.03), "#e6d8b0") +
    gouttesDHuile(20, 72, "#f6ecc8", [1.6, 4]) +
    semer(24, 64, 23, (x, y) => moule(x, y, entre(0, 360), entre(0.92, 1.1))) +
    oignons(13, 66, ["#e9c9d6", "#f6e6ec", "#d9a9bd"]) +
    herbesHachees(44, 70),
  "salade-nicoise": () => {
    return (
      assiette("#f4f0e4", "#dbd2bb", "#9b4251") +
      quartierDeTomate(-46, -26, -50) +
      quartierDeTomate(-20, -52, -20) +
      quartierDeTomate(48, 24, 120) +
      quartierDeTomate(22, 52, 160) +
      quartierDeTomate(-50, 14, 260) +
      demiOeuf(32, -44, 30, "#f6bf3a", 1.1) +
      demiOeuf(55, -12, 80, "#f6bf3a", 1.1) +
      demiOeuf(-34, 42, -30, "#f6bf3a", 1.1) +
      demiOeuf(-4, 58, 10, "#f6bf3a", 1) +
      // Les anneaux de poivron vert.
      [
        [6, -44],
        [40, 8],
        [-28, 12],
      ]
        .map(([x, y]) =>
          trait(
            `M${x! - 11} ${y!}C${x! - 13} ${y! - 13} ${x! - 2} ${y! - 13} ${x!} ${y! - 9}C${x! + 3} ${y! - 13} ${x! + 13} ${y! - 11} ${x! + 11} ${y!}C${x! + 11} ${y! + 12} ${x! + 2} ${y! + 12} ${x!} ${y! + 9}C${x! - 3} ${y! + 12} ${x! - 11} ${y! + 10} ${x! - 11} ${y!}Z`,
            "#4f9a3c",
            4.4,
          ),
        )
        .join("") +
      // Le thon, en gros morceaux au milieu.
      semer(9, 24, 14, (x, y) => poulet(x, y, parmi(["#d9ab8f", "#cc9a7e", "#e6bfa6"]), 1.05), {
        x: 2,
        y: -2,
      }) +
      [
        [-34, -8, 30],
        [18, 30, -20],
        [30, -20, -60],
      ]
        .map(([x, y, a]) =>
          poser(
            x!,
            y!,
            a!,
            trait("M-17 2C-8 -5 6 5 17 -2", "rgba(40,10,0,.3)", 6, 'transform="translate(1 2.5)"') +
              trait("M-17 2C-8 -5 6 5 17 -2", "#8a4a3a", 5.4) +
              trait("M-15 1C-8 -4 6 4 15 -2", "#d9a08a", 1.6),
          ),
        )
        .join("") +
      semer(9, 58, 24, (x, y) => rondelle(x, y, 6.5, "#fff6f4", "#d8365c")) +
      semer(
        12,
        58,
        20,
        (x, y) =>
          ovale(x + 1, y + 2, 5.6, 4.6, "rgba(20,10,0,.3)") +
          ovale(x, y, 5.6, 4.6, parmi(["#2a1f2c", "#3a2a36"])) +
          ovale(x - 1.6, y - 1.6, 1.8, 1, "#fff", -30, 'opacity=".6"'),
      ) +
      ciboule(9, 56) +
      basilic(-4, 2, 20, 0.85) +
      basilic(-30, -32, 210, 0.7) +
      basilic(36, 38, 100, 0.7)
    );
  },
  "creme-brulee": () =>
    assiette("#dfe8ee", "#b9cad6", "#9b4251") +
    cercle(3, 7, 69, "rgba(40,15,0,.28)") +
    cercle(0, 0, 67, "#dcd3c2") +
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * 2 * Math.PI;
      return trait(
        `M${(61 * Math.cos(a)).toFixed(1)} ${(61 * Math.sin(a)).toFixed(1)}L${(66 * Math.cos(a)).toFixed(1)} ${(66 * Math.sin(a)).toFixed(1)}`,
        "#fffdf8",
        5.6,
      );
    }).join("") +
    cercle(0, 0, 62, "#fdfbf6") +
    cercle(0, 0, 58, "#cfc5b5") +
    cercle(1, 1.5, 56, "#8a4210") +
    forme(tache(54, 0.02), "#c9701c") +
    forme(tache(44, 0.1, 12, -4, -4), "#dd8f2e") +
    semer(20, 46, 15, (x, y) =>
      forme(
        tache(entre(5, 10), 0.25, 8, x, y),
        parmi(["#8f4510", "#a3541a", "#f0b552"]),
        'opacity=".6"',
      ),
    ) +
    // La cuillère vient de casser le caramel.
    forme("M7 5L20 -5L34 -1L47 12L42 28L27 37L12 31L1 19Z", "#7a3a0e") +
    forme("M10 9Q21 -1 33 3L43 14Q42 24 38 27L27 33Q16 31 13 28L5 19Z", "#f8e6ae") +
    trait("M14 16C20 8 32 10 36 18", "#fffaea", 3.4) +
    trait("M8 6L-14 -2L-32 -20M22 -4L18 -26L30 -44M2 20L-22 30L-34 26M14 32L8 48", "#6d320a", 2) +
    trait("M8 4L-14 -4L-32 -22M20 -5L16 -27L28 -45M1 18L-22 28L-34 24", "#f9cf7c", 1.1) +
    trait("M-40 -18C-34 -34 -18 -44 -2 -44", "#fff", 4, 'opacity=".6"'),
  "fondue-moitie-moitie": () => {
    // Un dé de pain au bout de sa longue fourchette.
    const fourchette = (x: number, y: number, angle: number, manche: string) =>
      poser(
        x,
        y,
        angle,
        pave(8, 0, 76, 5, 2.5, "rgba(40,15,0,.2)") +
          pave(4, -2, 52, 4, 2, "#b9c0c6") +
          pave(52, -3.6, 32, 7.2, 3.6, manche) +
          pave(-15.5, -14.5, 28, 28, 5, "rgba(90,50,0,.28)") +
          pave(-14, -13, 25, 25, 4, "#a8662a") +
          pave(-12, -11, 21, 20, 3, "#f0d199") +
          semer(6, 9, 5, (u, v) => cercle(u - 2, v - 1, entre(0.9, 1.8), "#cf9f5c")) +
          forme("M-14 7C-9 3 -4 9 1 6C6 3 8 8 11 7V12H-14Z", "#fbe192"),
        1.25,
      );
    return (
      poser(
        0,
        0,
        40,
        pave(76, -8, 62, 24, 11, OMBRE) +
          pave(74, -13, 62, 24, 11, "#8a2f22") +
          pave(78, -10, 52, 5, 2.5, "#c9604c"),
      ) +
      cercle(4, 8, 89, OMBRE) +
      cercle(0, 0, 88, "#b5402f") +
      cercle(0, 0, 80, "#7d2a1e") +
      cercle(1.5, 2.5, 76, "#e0a83a") +
      forme(tache(73, 0.02), "#f6d77e") +
      forme(tache(54, 0.08), "#fae49c", 'opacity=".85"') +
      trait(
        "M-50 -10C-48 -46 6 -58 38 -36C60 -18 48 26 14 32C-12 34 -26 14 -12 0",
        "#e9bd55",
        5,
        'opacity=".8"',
      ) +
      trait("M-52 -13C-50 -48 6 -61 38 -39", "#fff6d3", 3.4, 'opacity=".9"') +
      semer(
        16,
        64,
        16,
        (x, y) =>
          `<circle cx="${Math.round(x)}" cy="${Math.round(y)}" r="${entre(2, 5).toFixed(1)}" fill="#fdf0bf" stroke="#e3b550" stroke-width="1"/>`,
      ) +
      semer(24, 62, 11, (x, y) => cercle(x, y, 1, "#5a3414")) +
      fourchette(-20, 24, 152, "#2f5aa0") +
      fourchette(4, -22, -112, "#2f7a3a") +
      fourchette(30, 24, 78, "#e9a21b") +
      trait("M-60 -57A83 83 0 0 1 14 -82", "#fff", 3, 'opacity=".4"')
    );
  },
  "pierogi-ruskie": () => {
    const chausson = "M-29 8C-31 -19 31 -19 29 8C22 14 -22 14 -29 8Z";
    const pierogi = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        forme(chausson, "rgba(40,20,0,.3)", 'transform="translate(2 4.5)"') +
          forme(chausson, "#d9c08c") +
          forme(chausson, "#fbeecb", 'transform="translate(-.4 -1.4) scale(.95)"') +
          // Le bord pincé.
          Array.from({ length: 9 }, (_, i) =>
            trait(
              `M${-24 + i * 6} ${11.5 - Math.abs(i - 4) * 0.4}V${6 - Math.abs(i - 4) * 0.3}`,
              "#cbae74",
              1.8,
            ),
          ).join("") +
          trait("M-26 5C-16 2 16 2 26 5", "#e3cd9c", 1.8) +
          forme(tache(7, 0.25, 8, 6, -5), "#dca75a", 'opacity=".55"') +
          trait("M-20 -5C-13 -11 0 -13 8 -12", "#fff", 2.4, 'opacity=".9"'),
        1.06,
      );
    return (
      assiette("#7c93ab", "#5d738a", "#f3e6c8") +
      pierogi(-30, -44, -14) +
      pierogi(30, -38, 12) +
      pierogi(-38, -10, 4) +
      pierogi(24, -4, -8) +
      pierogi(-32, 26, 12) +
      pierogi(8, 46, -12) +
      oignons(30, 50, ["#d99a3c", "#e8b75c", "#b9742a", "#f3d08a"], { x: -6, y: -2 }) +
      gouttesDHuile(12, 58, "#f3cf6a", [1.6, 3.6]) +
      coupelle(49, 40, 23, ["#f6f1e6", "#d9cfbd", "#fffdf6"]) +
      trait("M39 41C38 31 57 29 59 40C60 47 49 49 48 43", "#e6dfd0", 2.4) +
      semer(12, 56, 16, (x, y) => cercle(x, y, 1, "#33241a"))
    );
  },
  tartiflette: () =>
    pave(-108, -15, 30, 30, 10, "#4d5f45") +
    pave(78, -15, 30, 30, 10, "#4d5f45") +
    bol("#6d8262", "#4d5f45", "#d9a24a") +
    forme(tache(75, 0.02), "#f0cf86") +
    semer(30, 66, 18, (x, y) =>
      rondelle(x, y, entre(12, 14.5), parmi(["#f7dd94", "#f3d27e", "#fae6ab"]), "#d9a84e"),
    ) +
    lardons(22, 66, 19) +
    oignons(9, 64, ["#f3d08a", "#e0a94e"]) +
    // Le reblochon a fondu, croûte vers le haut.
    [
      [-20, -14, -30],
      [24, 20, 150],
    ]
      .map(([x, y, angle]) =>
        poser(
          x!,
          y!,
          angle!,
          forme(tache(47, 0.12, 14, 0, -4, 0.74), "#fbedbd", 'opacity=".95"') +
            forme(
              "M-40 8A41 41 0 0 1 40 8C24 14 -24 14 -40 8Z",
              "rgba(60,25,0,.35)",
              'transform="translate(1.5 4)"',
            ) +
            forme("M-40 8A41 41 0 0 1 40 8C24 14 -24 14 -40 8Z", "#c9762a") +
            forme("M-36 5A37 37 0 0 1 36 5C22 10 -22 10 -36 5Z", "#e39a42") +
            semer(17, 30, 8, (u, v) =>
              v > 2 || u * u + v * v > 900
                ? ""
                : forme(
                    tache(entre(2.6, 6), 0.3, 8, u, v),
                    parmi(["#f6cf86", "#b9611f", "#f9dea6"]),
                    'opacity=".75"',
                  ),
            ) +
            forme(
              "M-40 8C-24 13 24 13 40 8C34 24 20 16 12 24C4 30 -8 18 -18 24C-28 28 -36 18 -40 8Z",
              "#fdf0c4",
            ),
        ),
      )
      .join("") +
    semer(26, 68, 10, (x, y) => cercle(x, y, 1.1, "#4a2a14")),
};
