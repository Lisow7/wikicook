/**
 * Sonnerie des minuteurs (SPEC CA3.3, décision de Lisow du 14/12/2026) :
 * son + vibration + notification.
 *
 * - Son : un bip synthétisé (Web Audio), aucun fichier à télécharger. Le navigateur exige un
 *   premier geste pour jouer un son : `preparerSon()` est appelé quand on lance un minuteur.
 * - Vibration : Android seulement (Safari n'offre pas l'API Vibration).
 * - Notification : seulement si la personne l'a autorisée ; affichée par le service worker
 *   quand il est là (obligatoire sur Android), sinon par la page.
 */

type SessionAudio = { type: string };

let contexte: AudioContext | null = null;
let boucle: ReturnType<typeof setInterval> | null = null;

const MOTIF_VIBRATION = [400, 200, 400, 200, 400];

export function preparerSon(): void {
  try {
    // iPhone (Safari 16.4+) : jouer comme un lecteur de musique, pour ne pas dépendre
    // du seul volume des sonneries. Le mode silencieux coupe quand même : c'est écrit à l'écran.
    const session = (navigator as Navigator & { audioSession?: SessionAudio }).audioSession;
    if (session) session.type = "playback";
    contexte ??= new AudioContext();
    if (contexte.state === "suspended") void contexte.resume();
  } catch {
    // Pas de Web Audio : il reste la vibration, la notification et l'alerte à l'écran.
    contexte = null;
  }
}

/** Trois bips courts, aigus et doux, qui s'entendent par-dessus une hotte. */
function bips(): void {
  if (!contexte) return;
  const debut = contexte.currentTime + 0.02;
  for (let i = 0; i < 3; i++) {
    const t = debut + i * 0.28;
    const osc = contexte.createOscillator();
    const volume = contexte.createGain();
    osc.type = "triangle";
    osc.frequency.value = 1046.5; // do aigu
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(0.5, t + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(volume).connect(contexte.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  }
}

function vibrer(motif: number | number[]): void {
  // Sans geste de la personne depuis l'ouverture, le navigateur refuse (et le signale en erreur).
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation;
  if (activation && !activation.hasBeenActive) return;
  try {
    navigator.vibrate?.(motif);
  } catch {
    // Certains navigateurs refusent sans geste récent : l'alerte reste visible et sonore.
  }
}

/** Démarre la sonnerie en boucle ; sans effet si elle sonne déjà. */
export function sonner(): void {
  if (boucle) return;
  if (contexte?.state === "suspended") void contexte.resume();
  const une = () => {
    bips();
    vibrer(MOTIF_VIBRATION);
  };
  une();
  boucle = setInterval(une, 1800);
}

export function arreterSonnerie(): void {
  if (boucle) clearInterval(boucle);
  boucle = null;
  vibrer(0);
}

export type PermissionNotifications = NotificationPermission | "indisponible";

export function permissionNotifications(): PermissionNotifications {
  return typeof Notification === "undefined" ? "indisponible" : Notification.permission;
}

/** Demandée seulement après un geste (le lancement d'un minuteur), jamais à l'ouverture. */
export async function demanderNotifications(): Promise<PermissionNotifications> {
  if (typeof Notification === "undefined") return "indisponible";
  if (Notification.permission !== "default") return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function notifier(titre: string, texte: string, etiquette: string, url: string) {
  if (permissionNotifications() !== "granted") return;
  const options: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body: texte,
    tag: etiquette,
    renotify: true,
    requireInteraction: true,
    vibrate: MOTIF_VIBRATION,
    icon: "/icones/icone-192.png",
    data: { url },
  };
  try {
    const enregistrement = await navigator.serviceWorker?.getRegistration();
    if (enregistrement) {
      await enregistrement.showNotification(titre, options);
      return;
    }
    new Notification(titre, options);
  } catch {
    // Notification refusée par le système : l'alerte à l'écran et le son restent.
  }
}
