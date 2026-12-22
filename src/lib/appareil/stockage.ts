/**
 * Petite couche de stockage sur l'appareil (SPEC CA2.1) : IndexedDB, rien n'est envoyé au serveur.
 * Si IndexedDB est indisponible (navigation privée stricte, ancien navigateur), on lit `null`
 * et l'écriture échoue sans bruit : le site marche, il ne retient simplement rien.
 */
const BASE = "appareil";
const MAGASIN = "reglages";

function ouvrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB indisponible"));
    const demande = indexedDB.open(BASE, 1);
    demande.onupgradeneeded = () => demande.result.createObjectStore(MAGASIN);
    demande.onsuccess = () => resolve(demande.result);
    demande.onerror = () => reject(demande.error);
  });
}

async function operation<T>(
  mode: IDBTransactionMode,
  faire: (magasin: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const base = await ouvrir();
  try {
    return await new Promise<T>((resolve, reject) => {
      const demande = faire(base.transaction(MAGASIN, mode).objectStore(MAGASIN));
      demande.onsuccess = () => resolve(demande.result);
      demande.onerror = () => reject(demande.error);
    });
  } finally {
    base.close();
  }
}

export async function lire(cle: string): Promise<unknown> {
  try {
    return (await operation("readonly", (m) => m.get(cle))) ?? null;
  } catch {
    return null;
  }
}

export async function ecrire(cle: string, valeur: unknown): Promise<boolean> {
  try {
    await operation("readwrite", (m) => m.put(valeur, cle));
    return true;
  } catch {
    return false;
  }
}

/** Tout ce qui est gardé sur l'appareil, clé par clé (pour « Télécharger mes données »). */
export async function toutLire(): Promise<Record<string, unknown>> {
  try {
    const [cles, valeurs] = await Promise.all([
      operation("readonly", (m) => m.getAllKeys()),
      operation("readonly", (m) => m.getAll()),
    ]);
    return Object.fromEntries(cles.map((c, i) => [String(c), valeurs[i]]));
  } catch {
    return {};
  }
}

/** Efface tout ce qui est gardé sur l'appareil (« Effacer ce téléphone », CA8.3). */
export async function toutEffacer(): Promise<boolean> {
  try {
    await operation("readwrite", (m) => m.clear());
    return true;
  } catch {
    return false;
  }
}
