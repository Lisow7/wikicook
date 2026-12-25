/**
 * « Sauver mon plat » : une casserole par souci, vue de dessus comme les plats, et ce qu'il y a
 * dedans raconte le souci. Écrites telles quelles en SVG dans `public/dessins/soucis/` : elles sont
 * plus légères que des images. Les noms sont les `id` de `content/soucis.yaml`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import {
  cercle,
  entre,
  forme,
  graine,
  ovale,
  parmi,
  pave,
  poser,
  semer,
  trait,
} from "./pieces.mts";

/** Le milieu de la casserole, dans un carré de 120. */
const C = { x: 60, y: 68 };
const sel = (x: number, y: number) => poser(x, y, entre(0, 90), pave(-2, -2, 4, 4, 0.8, "#ffffff"));
const vague = (y: number) => `M36 ${y}q6-5 12 0t12 0 12 0 12 0`;
const rondelle = (x: number, y: number) =>
  poser(
    x,
    y,
    0,
    cercle(0, 0, 11.5, "#f2cf2f") +
      cercle(0, 0, 9.3, "#fff6c4") +
      [0, 60, 120].map((a) => poser(0, 0, a, trait("M0-8.5V8.5", "#f2cf2f", 1.6))).join(""),
  );
const pimentRouge = (x: number, y: number, angle: number) =>
  poser(
    x,
    y,
    angle,
    forme("M-14 0c6-7 18-6 27 3-10 5-22 4-27-3z", "#c62a1c") +
      trait("M-10-1c5-3 12-3 17 0", "#f0705c", 1.8) +
      trait("M-14 0l-6-3", "#3f7a35", 3.4),
  );
const grumeau = (x: number, y: number) => {
  const r = entre(3, 7);
  return cercle(x + 1, y + 1.4, r, "#cfae68") + cercle(x, y, r, "#fff5d8");
};

/** Le fond de chaque casserole, puis ce qu'il y a dedans. */
const DEDANS: Record<string, [fond: string, dedans: () => string]> = {
  sale: ["#c9562f", () => semer(32, 30, 7, sel, C)],
  piquant: [
    "#d9822b",
    () => pimentRouge(46, 62, 20) + pimentRouge(68, 72, -35) + pimentRouge(56, 84, 75),
  ],
  acide: ["#e2b54a", () => rondelle(47, 60) + rondelle(73, 65) + rondelle(57, 82)],
  fade: ["#e6dfcf", () => trait("M42 58c8-7 24-9 34-2", "#f6f1e6", 5)],
  liquide: [
    "#d98a4f",
    () =>
      [58, 72, 86].map((y) => trait(vague(y), "#f0b98a", 3.4)).join("") +
      cercle(74, 63, 4.5, "#e9752e") +
      cercle(49, 80, 4.5, "#5d8a3a"),
  ],
  epais: [
    "#a5642c",
    () =>
      forme(
        "M34 74c2-16 14-24 26-22 14-6 26 6 25 18-3 15-16 22-27 20-13 1-23-5-24-16z",
        "#c07d3d",
      ) +
      trait("M42 66c5-9 14-12 23-8", "#dca265", 5) +
      `<g transform="rotate(38 66 60)">${pave(62, 6, 7, 44, 3.5, "#caa06a")}${ovale(65.5, 56, 9, 12, "#b98a52")}</g>`,
  ],
  attache: [
    "#c98a3c",
    () =>
      forme("M40 84c-9-14 0-31 15-29 7-9 25-4 26 9 9 9 0 26-12 25-10 7-23 5-29-5z", "#2a1c14") +
      forme("M48 80c-4-8 1-16 9-15 5-6 14-2 14 5 4 6-1 13-8 13-5 3-12 1-15-3z", "#4a3021"),
  ],
  dur: [
    "#d9b36a",
    () =>
      semer(
        20,
        29,
        10,
        (x, y) =>
          ovale(
            x,
            y,
            6,
            4.8,
            parmi(["#f0e2bd", "#e3cf9c"]),
            0,
            'stroke="#a9874a" stroke-width="1.2"',
          ),
        C,
      ),
  ],
  sec: [
    "#c9a36a",
    () =>
      trait(
        "M34 62l14 5 6-13M48 67l4 14-11 10M52 81l16 3 8 12M68 84l3-16 16-5M71 68l-9-12 6-13",
        "#7d5a2e",
        2.6,
      ),
  ],
  colle: [
    "#ece6d8",
    () =>
      forme("M37 72c0-13 11-18 20-16 9-7 25 0 25 12 5 10-4 21-15 19-11 6-29 0-30-15z", "#fbf8f0") +
      semer(
        15,
        18,
        8,
        (x, y) => poser(x, y, entre(0, 180), pave(-4, -1.4, 8, 2.8, 1.4, "#d8cfbb")),
        { x: 60, y: 71 },
      ),
  ],
  grumeaux: ["#efd9a0", () => semer(12, 27, 14, grumeau, C)],
  casse: [
    "#4a4f57",
    () =>
      [
        "M37 60c6-9 16-12 25-10l-6 13 5 8-9 14c-10-3-17-13-15-25z",
        "M69 51c10 3 17 12 16 21l-15 3-7-9z",
        "M59 90l7-14 17 2c-4 8-13 13-24 12z",
      ]
        .map((t) => forme(t, "#eab735"))
        .join("") + trait("M43 62c4-5 8-7 13-7M73 58c4 2 6 5 7 8", "#f7d978", 3.4),
  ],
};

const manche = (x: number, y: number, h: number, couleur: string) => pave(x, y, 14, h, 7, couleur);

const casserole = ([fond, dedans]: [string, () => string]) =>
  `<g transform="rotate(45 60 68)">${manche(55, -8, 42, "#0003")}${manche(52, -12, 44, "#24282e")}</g>` +
  cercle(64, 74, 43, "#0002") +
  cercle(60, 68, 43, "#3a4048") +
  cercle(60, 68, 39, "#565d67") +
  cercle(60, 68, 35.5, fond) +
  dedans() +
  trait("M22.5 62a38 38 0 0 1 24-30", "#8a929d", 3);

export function ecrireSoucis(sortie: string): void {
  mkdirSync(sortie, { recursive: true });
  for (const [id, souci] of Object.entries(DEDANS)) {
    graine(id);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${casserole(souci)}</svg>\n`;
    writeFileSync(`${sortie}${id}.svg`, svg);
  }
}
