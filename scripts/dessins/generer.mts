/**
 * Dessine les plats et les ingrédients et écrit `public/dessins/` : `npm run dessins`.
 * Les images sont dans le dépôt (la construction du site n'a rien à dessiner) et chaque plat existe
 * en deux tailles. Une recette sans dessin montre l'assiette vide (`rewrites` de next.config.ts).
 * Tout refaire prend deux minutes : `npm run dessins -- coq-au-vin samosas` ne refait que ces plats.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
// Installé avec Next.js, qui s'en sert pour ses propres images.
import sharp from "sharp";
import { INGREDIENTS } from "./ingredients.mts";
import { assiette } from "./pieces.mts";
import { PLATS } from "./plats.mts";
import { ecrireSoucis } from "./soucis.mts";

const SORTIE = fileURLToPath(new URL("../../public/dessins/", import.meta.url));
const LISTE = fileURLToPath(new URL("../../src/lib/contenu/dessins.ts", import.meta.url));
const GRAND = 520;
const PETIT = 320;
/** Les manches et les poignées dépassent : ces plats sont vus d'un peu plus loin. */
const CADRE: Record<string, number> = {
  chakchouka: 150,
  "gratin-dauphinois": 112,
  "soupe-a-l-oignon": 112,
  "boeuf-bourguignon": 112,
  "blanquette-de-veau": 112,
  "hachis-parmentier": 112,
  "lasagnes-bolognaise": 112,
  moussaka: 112,
  "coq-au-vin": 112,
  "moules-marinieres": 112,
  "macaroni-and-cheese": 112,
  tartiflette: 112,
  "fondue-moitie-moitie": 126,
  "paella-valenciana": 114,
};

async function ecrire(fichier: string, svg: string, cote: number, cadre = 104) {
  const boite = `${-cadre} ${-cadre} ${2 * cadre} ${2 * cadre}`;
  const image = `<svg xmlns="http://www.w3.org/2000/svg" width="${cote}" height="${cote}" viewBox="${boite}">${svg}</svg>`;
  await sharp(Buffer.from(image)).webp({ quality: 82, effort: 6 }).toFile(`${SORTIE}${fichier}`);
}

const demandes = process.argv.slice(2);
const aFaire = ({ slug }: { slug: string }) => !demandes.length || demandes.includes(slug);
if (!demandes.length) rmSync(SORTIE, { recursive: true, force: true });
mkdirSync(`${SORTIE}ingredients`, { recursive: true });
const plats = [
  ...PLATS,
  { slug: "assiette", svg: assiette(undefined, undefined, "#e9a21b") },
].filter(aFaire);
await Promise.all([
  ...plats.map(({ slug, svg }) => ecrire(`${slug}.webp`, svg, GRAND, CADRE[slug])),
  ...plats.map(({ slug, svg }) => ecrire(`${slug}-petit.webp`, svg, PETIT, CADRE[slug])),
  ...INGREDIENTS.filter(aFaire).map(({ slug, svg }) =>
    ecrire(`ingredients/${slug}.webp`, svg, 220),
  ),
]);

ecrireSoucis(`${SORTIE}soucis/`);

const mots = (liste: readonly { slug: string }[]) =>
  liste.map((d) => `  ${JSON.stringify(d.slug)},\n`).join("");
writeFileSync(
  LISTE,
  `/** Écrit par \`npm run dessins\` : ne pas modifier à la main. */
export const PLATS_DESSINES: readonly string[] = [
${mots(PLATS)}];

/** Mots du lexique proposés sur l'accueil (« Qu'avez-vous sous la main ? »). */
export const INGREDIENTS_DESSINES = [
${mots(INGREDIENTS)}] as const;
`,
);
