/**
 * Lecture des fiches d'amorçage : Markdown avec un en-tête YAML (SPEC § 6.4).
 * Sert à la construction du site, au script de vérification et à l'import en base.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse } from "yaml";
import { incoherences, schemaFiche, type Fiche } from "./schema.ts";

export class FicheInvalide extends Error {
  // Champs déclarés à part : Node (sans compilation) n'accepte pas les propriétés de constructeur.
  readonly fichier: string;
  readonly problemes: string[];

  constructor(fichier: string, problemes: string[]) {
    super(`${fichier} :\n  - ${problemes.join("\n  - ")}`);
    this.name = "FicheInvalide";
    this.fichier = fichier;
    this.problemes = problemes;
  }
}

const EN_TETE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

/** Lit une fiche à partir de son texte. Lève `FicheInvalide` avec tous les problèmes trouvés. */
export function lireFiche(brut: string, fichier = "fiche"): Fiche {
  const morceaux = EN_TETE.exec(brut);
  if (!morceaux) throw new FicheInvalide(fichier, ["en-tête YAML introuvable (--- … ---)"]);
  const [, yaml = "", corps = ""] = morceaux;

  let donnees: unknown;
  try {
    // YAML 1.2, schéma « core » : aucune balise personnalisée, aucune exécution de code.
    donnees = parse(yaml, { schema: "core", uniqueKeys: true, maxAliasCount: 0 });
  } catch (e) {
    throw new FicheInvalide(fichier, [`YAML illisible : ${(e as Error).message}`]);
  }

  const resultat = schemaFiche.safeParse(donnees);
  if (!resultat.success) {
    throw new FicheInvalide(
      fichier,
      resultat.error.issues.map((i) => `${i.path.join(".") || "(racine)"} : ${i.message}`),
    );
  }
  const problemes = incoherences(resultat.data);
  if (problemes.length) throw new FicheInvalide(fichier, problemes);

  // Le corps est du texte simple : des paragraphes séparés par une ligne vide, jamais du HTML.
  const histoire = corps
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

  return { ...resultat.data, histoire };
}

/** Lit toutes les fiches d'un dossier `content/seed/<region>/<slug>.md`. */
export function lireFiches(dossier: string): Fiche[] {
  const fichiers = readdirSync(dossier, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".md") && f.includes(sep))
    .sort();

  const fiches: Fiche[] = [];
  const erreurs: FicheInvalide[] = [];
  for (const f of fichiers) {
    const chemin = join(dossier, f);
    const nom = relative(process.cwd(), chemin);
    try {
      const fiche = lireFiche(readFileSync(chemin, "utf8"), nom);
      const attendu = join(fiche.region, `${fiche.slug}.md`);
      if (f !== attendu) throw new FicheInvalide(nom, [`le fichier doit s’appeler ${attendu}`]);
      fiches.push(fiche);
    } catch (e) {
      if (e instanceof FicheInvalide) erreurs.push(e);
      else throw e;
    }
  }
  if (erreurs.length) throw new AggregateError(erreurs, erreurs.map((e) => e.message).join("\n"));
  return fiches;
}
