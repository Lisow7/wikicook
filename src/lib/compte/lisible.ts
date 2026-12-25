/**
 * « Télécharger, à lire » : une page HTML seule, sans script ni image, qui s'ouvre partout et
 * s'imprime. Elle dit l'essentiel en toutes lettres ; le détail complet est dans le fichier JSON.
 */
import { fusionner, carnetValide, vivants } from "@/lib/appareil/carnet";
import type { MesDonnees } from "./export";

/** Traduit une clé complète de messages/*.json (« Lisible.titre »). */
export type Traduire = (cle: string, valeurs?: Record<string, string | number>) => string;

type Ligne = Record<string, unknown>;

export function echapper(texte: string): string {
  return texte
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const texte = (v: unknown): string => (typeof v === "string" ? v : "");
const lignes = (v: unknown): Ligne[] => (Array.isArray(v) ? (v as Ligne[]) : []);

/** `evite` : le régime et les allergènes de « Ma table », déjà dans la langue de la personne. */
export function pageLisible(
  d: MesDonnees,
  langue: "fr" | "en",
  traduire: Traduire,
  evite: string,
): string {
  const mots: Traduire = (cle, valeurs) => traduire(`Lisible.${cle}`, valeurs);
  const format = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "long",
  });
  const jour = (v: unknown): string => {
    const date = new Date(typeof v === "number" ? v : texte(v));
    return v && !Number.isNaN(date.getTime()) ? format.format(date) : "";
  };
  /** « Dal tadka, publiée, 24 décembre 2026 » : seulement les morceaux connus. */
  const phrase = (...morceaux: unknown[]) => morceaux.map(texte).filter(Boolean).join(", ");
  const paires = (liste: [string, unknown][]) =>
    liste
      .filter(([, v]) => texte(v))
      .map(([cle, v]) => `<dt>${echapper(mots(cle))}</dt><dd>${echapper(texte(v))}</dd>`)
      .join("");
  const rubrique = (cle: string, contenu: string) =>
    contenu ? `<section><h2>${echapper(mots(cle))}</h2>${contenu}</section>` : "";
  const puces = (cle: string, liste: string[]) =>
    rubrique(
      cle,
      liste.length ? `<ul>${liste.map((l) => `<li>${echapper(l)}</li>`).join("")}</ul>` : "",
    );
  const definitions = (cle: string, liste: [string, unknown][]) => {
    const contenu = paires(liste);
    return rubrique(cle, contenu ? `<dl>${contenu}</dl>` : "");
  };

  const c = d.compte;
  const profil = (c?.profil ?? {}) as Ligne;
  const choix = (profil.emails ?? {}) as Ligne;
  const table = (d.appareil.table ?? {}) as Ligne;
  // Le carnet du compte et celui de l'appareil, réunis comme à la synchronisation.
  const duCompte = Object.fromEntries(
    lignes(c?.carnet).map((l) => [texte(l.cle), { v: l.v, t: Number(l.t) }]),
  );
  const carnet = fusionner(carnetValide(d.appareil.carnet), carnetValide(duCompte));
  const statut = (genre: "contributionsStatuts" | "statuts" | "demandesStatuts", v: unknown) =>
    texte(v) ? traduire(`Participation.${genre}.${texte(v)}`) : "";

  const corps = [
    c?.incomplet ? `<p><strong>${echapper(mots("incomplet"))}</strong></p>` : "",
    definitions("compte", [
      ["nom", profil.pseudo],
      ["email", c?.compte?.email],
      ["creeLe", jour(profil.cree_le ?? c?.compte?.cree_le)],
      ["derniereVisite", jour(profil.derniere_visite)],
      ["quinzeAns", jour(profil.quinze_ans_le)],
      ["regles", jour(profil.regles_acceptees_le)],
      ["emailSignalement", c && mots(choix.signalement === true ? "oui" : "non")],
      ["emailModifications", c && mots(choix.modifications === true ? "oui" : "non")],
    ]),
    puces(
      "connexions",
      lignes(c?.connexions).map((l) =>
        phrase(
          mots(`fournisseurs.${texte(l.fournisseur) || "email"}`),
          l.email,
          jour(l.ajoutee_le),
        ),
      ),
    ),
    puces(
      "favoris",
      vivants(carnet, "favori").map(([, f]) => phrase(f.titre, jour(f.ajouteLe))),
    ),
    puces(
      "collections",
      vivants(carnet, "collection").map(([, l]) =>
        mots("collection", { nom: l.nom, n: l.fiches.length }),
      ),
    ),
    puces("courses", [
      ...vivants(carnet, "courses").map(([, l]) => l.titre),
      ...vivants(carnet, "libre").map(([, l]) => l.nom),
    ]),
    puces(
      "cuisines",
      vivants(carnet, "cuisine").map(([, l]) =>
        phrase(l.titre, mots("fois", { n: l.fois }), jour(l.derniere)),
      ),
    ),
    puces(
      "modifications",
      lignes(c?.modifications).map((l) =>
        phrase(l.titre, statut("contributionsStatuts", l.statut), jour(l.cree_le), l.motif),
      ),
    ),
    puces(
      "signalements",
      lignes(c?.signalements).map((l) =>
        phrase(
          mots("numero", { n: Number(l.numero) }),
          l.slug,
          statut("statuts", l.statut),
          jour(l.cree_le),
          l.ecrit,
          l.juste,
          l.explication,
        ),
      ),
    ),
    puces(
      "notes",
      lignes(c?.notes).map((l) =>
        phrase(l.slug, mots("etoiles", { n: Number(l.etoiles) }), jour(l.modifiee_le)),
      ),
    ),
    puces(
      "demandes",
      lignes(c?.demandes).map((l) =>
        phrase(l.nom, statut("demandesStatuts", l.statut), jour(l.cree_le), l.reponse),
      ),
    ),
    definitions("appareil", [
      ["personnes", table.personnes ? String(table.personnes) : ""],
      ["evite", evite],
    ]),
  ].join("\n");

  return `<!doctype html>
<html lang="${langue}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${echapper(mots("titre"))}</title>
<style>
  :root { color-scheme: light dark; }
  body { max-width: 42rem; margin: 2rem auto; padding: 0 1.25rem; font: 1rem/1.5 system-ui, sans-serif; }
  h2 { margin: 2rem 0 0.5rem; font-size: 1.2rem; }
  dt { font-weight: 700; }
  dd { margin: 0 0 0.5rem; overflow-wrap: anywhere; }
  li { overflow-wrap: anywhere; }
</style>
<h1>${echapper(mots("titre"))}</h1>
<p>${echapper(mots("intro", { date: jour(d.exporteLe) }))}</p>
${corps}
</html>
`;
}
