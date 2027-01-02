/*
 * Service worker de WikiCook (SPEC F11) : une recette déjà ouverte reste lisible et cuisinable
 * hors connexion, et les minuteurs peuvent afficher une notification.
 *
 * Règles :
 * - pages publiques (/fr/…, /en/…, /images/…) : le réseau d'abord, la copie gardée si pas de réseau.
 *   Une mise à jour du site est donc vue dès qu'il y a du réseau ;
 * - fichiers de /_next/static/ et /icones/ : leur nom change à chaque version, la copie suffit ;
 * - dessins et photos des plats (/dessins/, /photos/) : la copie tout de suite, remplacée en arrière-plan ;
 * - page jamais ouverte et pas de réseau : « Pas de réseau », gardée dès l'installation ;
 * - jamais de copie de /api/, des requêtes autres que GET, des autres sites, ni d'une réponse
 *   « no-store » ou privée (CA11.6 : compte, carnet et relecture ne seront jamais gardés).
 */
const VERSION = "1";
const PAGES = `wikicook-pages-${VERSION}`;
const FICHIERS = `wikicook-fichiers-${VERSION}`;
const SECOURS = `wikicook-secours-${VERSION}`;
const PAGES_MAX = 60;

/** Toujours sur l'appareil, dans les deux langues : « Pas de réseau » et le carnet. */
const PAGES_DE_SECOURS = {
  fr: ["/fr/hors-ligne", "/fr/carnet"],
  en: ["/en/offline", "/en/notebook"],
};

self.addEventListener("install", (evenement) => {
  void self.skipWaiting();
  evenement.waitUntil(garderSecours());
});

self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    (async () => {
      const gardes = new Set([PAGES, FICHIERS, SECOURS]);
      for (const nom of await caches.keys()) {
        if (nom.startsWith("wikicook-") && !gardes.has(nom)) await caches.delete(nom);
      }
      await self.clients.claim();
    })(),
  );
});

function estFichier(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icones/");
}

const estImageDePlat = (url) => /^\/(dessins|photos)\//.test(url.pathname);

function estPagePublique(url) {
  return /^\/(fr|en)(\/|$)/.test(url.pathname) || url.pathname.startsWith("/images/");
}

function gardable(reponse) {
  const cache = reponse.headers.get("Cache-Control") || "";
  return reponse.ok && reponse.type === "basic" && !/no-store|private/.test(cache);
}

async function limiter(nomCache, max) {
  const cache = await caches.open(nomCache);
  const cles = await cache.keys();
  for (const cle of cles.slice(0, Math.max(0, cles.length - max))) await cache.delete(cle);
}

/** Une page de secours sans ses styles ne servirait à rien : on garde aussi les fichiers qu'elle cite. */
async function garderSecours() {
  const secours = await caches.open(SECOURS);
  const fichiers = await caches.open(FICHIERS);
  await Promise.all(
    Object.values(PAGES_DE_SECOURS)
      .flat()
      .map(async (adresse) => {
        try {
          const reponse = await fetch(adresse);
          if (!gardable(reponse)) return;
          const texte = await reponse.clone().text();
          await secours.put(adresse, reponse);
          for (const [url] of texte.matchAll(/\/_next\/static\/[\w./~-]+\.(?:css|js|woff2)/g)) {
            if (await fichiers.match(url)) continue;
            const fichier = await fetch(url);
            if (gardable(fichier)) await fichiers.put(url, fichier);
          }
        } catch {
          // Pas de réseau pendant l'installation : le navigateur montrera son propre message.
        }
      }),
  );
}

async function pageDeSecours(requete) {
  const secours = await caches.open(SECOURS);
  const chemin = new URL(requete.url).pathname;
  const langue = /^\/en(\/|$)/.test(chemin) ? "en" : "fr";
  return (
    (await secours.match(chemin)) ||
    (requete.mode === "navigate" ? secours.match(PAGES_DE_SECOURS[langue][0]) : undefined)
  );
}

async function reseauDAbord(requete) {
  const cache = await caches.open(PAGES);
  try {
    const reponse = await fetch(requete);
    if (gardable(reponse)) {
      await cache.put(requete, reponse.clone());
      void limiter(PAGES, PAGES_MAX);
    }
    return reponse;
  } catch (erreur) {
    const copie = await cache.match(requete);
    if (copie) return copie;
    const secours = await pageDeSecours(requete);
    if (secours) return secours;
    throw erreur;
  }
}

/** L'application installée s'ouvre sur « / » : sans réseau, l'accueil gardé, dans sa langue. */
async function accueil(requete) {
  try {
    return await fetch(requete);
  } catch {
    const gardees = await (await caches.open(PAGES)).keys();
    const derniere = gardees
      .map((r) => new URL(r.url).pathname)
      .findLast((c) => /^\/(fr|en)$/.test(c));
    return Response.redirect(derniere || "/fr");
  }
}

async function copieDAbord(requete) {
  const cache = await caches.open(FICHIERS);
  const copie = await cache.match(requete);
  if (copie) return copie;
  const reponse = await fetch(requete);
  if (gardable(reponse)) await cache.put(requete, reponse.clone());
  return reponse;
}

async function copiePuisReseau(requete) {
  const cache = await caches.open(FICHIERS);
  const copie = await cache.match(requete);
  const frais = fetch(requete).then(async (reponse) => {
    if (gardable(reponse)) await cache.put(requete, reponse.clone());
    return reponse;
  });
  if (!copie) return frais;
  frais.catch(() => {}); // Pas de réseau : la copie suffit.
  return copie;
}

self.addEventListener("fetch", (evenement) => {
  const requete = evenement.request;
  if (requete.method !== "GET") return;
  const url = new URL(requete.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (estFichier(url)) evenement.respondWith(copieDAbord(requete));
  else if (estImageDePlat(url)) evenement.respondWith(copiePuisReseau(requete));
  else if (url.pathname === "/") evenement.respondWith(accueil(requete));
  else if (estPagePublique(url)) evenement.respondWith(reseauDAbord(requete));
});

/** La page demande de garder des adresses déjà affichées (elle-même, la fiche, ses fichiers). */
self.addEventListener("message", (evenement) => {
  const donnees = evenement.data;
  if (!donnees || donnees.type !== "garder" || !Array.isArray(donnees.urls)) return;
  evenement.waitUntil(
    Promise.all(
      donnees.urls.slice(0, 200).map(async (brute) => {
        try {
          const url = new URL(String(brute), self.location.origin);
          if (url.origin !== self.location.origin) return;
          if (estFichier(url) || estImageDePlat(url)) {
            const cache = await caches.open(FICHIERS);
            if (await cache.match(url)) return;
            const reponse = await fetch(url);
            if (gardable(reponse)) await cache.put(url, reponse);
          } else if (estPagePublique(url)) {
            const reponse = await fetch(url);
            if (gardable(reponse)) await (await caches.open(PAGES)).put(url, reponse);
          }
        } catch {
          // Pas de réseau ou adresse refusée : on gardera la page à la prochaine visite.
        }
      }),
    ),
  );
});

/** Toucher la notification d'un minuteur ramène sur le mode cuisine. */
self.addEventListener("notificationclick", (evenement) => {
  evenement.notification.close();
  const cible = new URL(
    (evenement.notification.data && evenement.notification.data.url) || "/",
    self.location.origin,
  );
  if (cible.origin !== self.location.origin) return;
  evenement.waitUntil(
    (async () => {
      const fenetres = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const fenetre of fenetres) {
        if (new URL(fenetre.url).pathname === cible.pathname && "focus" in fenetre) {
          return fenetre.focus();
        }
      }
      return self.clients.openWindow(cible.href);
    })(),
  );
});
