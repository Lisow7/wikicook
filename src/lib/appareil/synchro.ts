/**
 * Synchronisation du carnet avec le compte (CA7.3, CA7.4), depuis le navigateur.
 * On envoie tout le carnet de l'appareil ; le serveur le réunit avec celui du compte, élément par
 * élément (le plus récent l'emporte), et renvoie le résultat, qu'on réunit à son tour avec
 * l'appareil (une modification faite pendant l'envoi n'est jamais perdue).
 * Sans compte, l'API répond 401 et rien ne quitte l'appareil.
 */
import { carnetValide, fusionner, lireCarnet, modifier, type Carnet } from "./carnet";
import {
  garderRecetteEnCours,
  lireRecetteEnCours,
  oublierRecetteEnCours,
  type RecetteEnCours,
} from "./cuisine";
import { lireTableDatee, poserTableDatee } from "./table";

export type EtatSynchro =
  "sans-compte" | "profil-a-creer" | "a-jour" | "hors-ligne" | "indisponible";

const CLE_TABLE = "table:moi";
const CLE_EN_COURS = "encours:moi";

/** Le carnet de l'appareil, plus la table et la recette en cours (gardées à part). */
async function carnetAEnvoyer(): Promise<Carnet> {
  const [carnet, table, enCours] = await Promise.all([
    lireCarnet(),
    lireTableDatee(),
    lireRecetteEnCours(),
  ]);
  const envoi: Carnet = { ...carnet };
  if (table) envoi[CLE_TABLE] = { v: { personnes: table.personnes }, t: table.majLe };
  // Une recette en cours l'emporte sur la trace « finie » si elle est plus récente.
  if (enCours && enCours.majLe > (carnet[CLE_EN_COURS]?.t ?? 0)) {
    envoi[CLE_EN_COURS] = { v: enCours, t: enCours.majLe };
  }
  return envoi;
}

async function appliquer(serveur: Carnet, envoye: Carnet): Promise<void> {
  const { [CLE_TABLE]: table, [CLE_EN_COURS]: enCours, ...reste } = serveur;
  await modifier((c) => fusionner(c, reste));

  const tableLocale = envoye[CLE_TABLE];
  if (table?.v && table.t > (tableLocale?.t ?? 0)) {
    await poserTableDatee((table.v as { personnes: number }).personnes, table.t);
  }

  const enCoursLocal = envoye[CLE_EN_COURS];
  if (enCours && enCours.t > (enCoursLocal?.t ?? 0)) {
    if (enCours.v) await garderRecetteEnCours(enCours.v as unknown as RecetteEnCours);
    else await oublierRecetteEnCours();
    await modifier((c) => ({ ...c, [CLE_EN_COURS]: enCours }));
  }
}

let enVol: Promise<EtatSynchro> | null = null;

/** Lance une synchronisation (une seule à la fois). */
export function synchroniser(): Promise<EtatSynchro> {
  enVol ??= (async (): Promise<EtatSynchro> => {
    try {
      const envoye = await carnetAEnvoyer();
      let reponse: Response;
      try {
        reponse = await fetch("/api/carnet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ elements: envoye }),
          credentials: "same-origin",
        });
      } catch {
        return "hors-ligne";
      }
      if (reponse.status === 401) return "sans-compte";
      if (reponse.status === 403) return "profil-a-creer";
      if (!reponse.ok) return "indisponible";
      const { elements } = (await reponse.json()) as { elements?: unknown };
      await appliquer(carnetValide(elements), envoye);
      return "a-jour";
    } catch {
      return "indisponible";
    } finally {
      enVol = null;
    }
  })();
  return enVol;
}
