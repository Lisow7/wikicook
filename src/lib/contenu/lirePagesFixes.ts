import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { lirePageFixe, type IdPageFixe, type PageFixe } from "./pagesFixes";

const DOSSIER = join(process.cwd(), "content", "pages");

/** La page dans la langue demandée, sinon en français (signalé par `traduite: false`). */
export function pageFixe(id: IdPageFixe, langue: string): PageFixe {
  const chemin = join(DOSSIER, langue, `${id}.md`);
  if (existsSync(chemin)) return lirePageFixe(readFileSync(chemin, "utf8"));
  return lirePageFixe(readFileSync(join(DOSSIER, "fr", `${id}.md`), "utf8"), langue === "fr");
}
