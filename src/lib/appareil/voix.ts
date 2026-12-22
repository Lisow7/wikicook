/**
 * Lecture à voix haute avec la voix intégrée du téléphone (Web Speech, décision de Lisow).
 * Rien ne part sur le réseau de notre fait : c'est le système qui parle.
 */

export function voixDisponible(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function choisirVoix(langue: string): SpeechSynthesisVoice | undefined {
  const voix = window.speechSynthesis.getVoices();
  const memeLangue = voix.filter((v) => v.lang.toLowerCase().startsWith(langue));
  // Une voix de l'appareil d'abord : elle marche hors connexion.
  return memeLangue.find((v) => v.localService) ?? memeLangue[0];
}

export function lireAVoixHaute(texte: string, langue: string, fin: () => void): void {
  if (!voixDisponible()) return fin();
  const synthese = window.speechSynthesis;
  synthese.cancel();
  const phrase = new SpeechSynthesisUtterance(texte);
  phrase.lang = langue === "fr" ? "fr-FR" : "en-GB";
  const voix = choisirVoix(langue);
  if (voix) phrase.voice = voix;
  phrase.rate = 0.95;
  phrase.onend = fin;
  phrase.onerror = fin;
  synthese.speak(phrase);
}

export function arreterLecture(): void {
  if (voixDisponible()) window.speechSynthesis.cancel();
}
