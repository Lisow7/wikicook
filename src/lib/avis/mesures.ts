import { DOMAINE } from "@/config/domaine";
import {
  lettreSuspension,
  MOTIFS_SUSPENSION,
  type MotifRetrait,
  type MotifSuspension,
} from "@/lib/domain/gestion";
import { boutonHtml, cadre, echapper, type Courriel, type Langue } from "./modeles";

/**
 * E-mails des décisions de l'administrateur (planche « Garder la main »). Ils partent toujours, sans
 * lien de désinscription : la loi impose de dire à la personne ce qui a été décidé, pourquoi, et
 * comment contester (DSA, art. 17).
 */
export interface Mesure {
  langue: Langue;
  nom: string;
  genre: "warning" | "suspension" | "rename" | "hidden" | "withdrawn";
  motif: string | null;
  message: string | null;
  titre: string | null;
  numero: number | null;
  fin: Date | null;
  /** La décision est défaite : suspension levée, contenu ou nom rendu. */
  levee: boolean;
  /** Contestée, et maintenue. */
  maintenue: boolean;
  reponse: string | null;
}

const TEXTES = {
  fr: {
    bonjour: (n: string) => `Bonjour ${n},`,
    bouton: "Ouvrir Ma participation",
    chemin: "/fr/participation",
    pied: "wikicook.fr · E-mail envoyé parce qu’une décision concerne votre compte.",
    motifs: {
      donnees: "données personnelles",
      copie: "texte ou photo copiés",
      sante: "dangereux pour la santé",
      haine: "haine ou insultes",
      publicite: "publicité",
    },
    contester: "Vous avez six mois pour contester dans «\u00a0Ma participation\u00a0».",
    warning: "Un avertissement sur WikiCook",
    suspension: "Votre compte ne peut plus contribuer",
    rename: "Votre nom a été changé",
    renameTexte:
      "Votre nom affiché ne respectait pas les règles de la communauté\u202f: nous l’avons changé. Vous pouvez en choisir un autre dans «\u00a0Mon compte\u00a0».",
    hidden: (titre: string) => `Votre version de ${titre} est masquée`,
    hiddenTexte: (titre: string, numero: number, motif: string) =>
      `La version ${numero} de ${titre}, que vous avez écrite, n’est plus visible. Motif\u202f: ${motif}.`,
    withdrawn: (titre: string) => `${titre} n’est plus en ligne`,
    withdrawnTexte: (titre: string, motif: string) =>
      `La recette ${titre}, que vous avez modifiée, n’est plus en ligne. Motif\u202f: ${motif}.`,
    levee: {
      suspension: ["Vous pouvez de nouveau contribuer", "La suspension de votre compte est levée."],
      warning: ["Votre avertissement est retiré", "Votre avertissement est retiré."],
      rename: ["Votre nom est rendu", "Votre ancien nom affiché est de retour."],
      hidden: ["Votre version est de nouveau visible", "Votre version est de nouveau visible."],
      withdrawn: ["La recette est de nouveau en ligne", "La recette est de nouveau en ligne."],
    },
    maintenue: [
      "Réponse à votre contestation",
      "Nous avons relu votre contestation. La décision est maintenue, et elle est définitive.",
    ],
    reponse: (texte: string) => `Notre réponse\u202f: «\u00a0${texte}\u00a0»`,
  },
  en: {
    bonjour: (n: string) => `Hello ${n},`,
    bouton: "Open My activity",
    chemin: "/en/my-activity",
    pied: "wikicook.fr · You get this email because a decision was made about your account.",
    motifs: {
      donnees: "personal details",
      copie: "copied text or photo",
      sante: "health risk",
      haine: "hate or insults",
      publicite: "advertising",
    },
    contester: "You have six months to appeal in “My activity”.",
    warning: "A warning from WikiCook",
    suspension: "Your account can’t contribute any more",
    rename: "Your name has been changed",
    renameTexte:
      "Your display name did not follow the community rules, so we changed it. You can choose another one in “My account”.",
    hidden: (titre: string) => `Your version of ${titre} is hidden`,
    hiddenTexte: (titre: string, numero: number, motif: string) =>
      `Version ${numero} of ${titre}, which you wrote, can no longer be seen. Reason: ${motif}.`,
    withdrawn: (titre: string) => `${titre} is no longer online`,
    withdrawnTexte: (titre: string, motif: string) =>
      `The recipe ${titre}, which you edited, is no longer online. Reason: ${motif}.`,
    levee: {
      suspension: ["You can contribute again", "Your account is no longer suspended."],
      warning: ["Your warning has been removed", "Your warning has been removed."],
      rename: ["Your name is back", "Your previous display name is back."],
      hidden: ["Your version can be seen again", "Your version can be seen again."],
      withdrawn: ["The recipe is back online", "The recipe is back online."],
    },
    maintenue: [
      "Answer to your appeal",
      "We read your appeal again. The decision stands, and it is final.",
    ],
    reponse: (texte: string) => `Our answer: “${texte}”`,
  },
} as const;

/** Un sujet d'e-mail tient sur une ligne. */
const uneLigne = (s: string) =>
  s
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, 120);

function contenu(m: Mesure): { sujet: string; lignes: string[] } {
  const t = TEXTES[m.langue];
  const bonjour = t.bonjour(m.nom);
  const reponse = m.reponse?.trim() ? [t.reponse(m.reponse.trim())] : [];
  if (m.levee) {
    const [sujet, texte] = t.levee[m.genre];
    return { sujet, lignes: [bonjour, texte, ...reponse] };
  }
  if (m.maintenue) {
    const [sujet, texte] = t.maintenue;
    return { sujet, lignes: [bonjour, texte, ...reponse] };
  }
  const titre = m.titre ?? "";
  const motif = m.motif && m.motif in t.motifs ? t.motifs[m.motif as MotifRetrait] : "";
  switch (m.genre) {
    case "suspension": {
      const connu = MOTIFS_SUSPENSION.includes(m.motif as MotifSuspension);
      return {
        sujet: t.suspension,
        lignes: lettreSuspension({
          langue: m.langue,
          nom: m.nom,
          motif: connu ? (m.motif as MotifSuspension) : "degradations",
          fin: m.fin,
        }),
      };
    }
    // Le message de l'administrateur commence déjà par « Bonjour ».
    case "warning":
      return { sujet: t.warning, lignes: [m.message ?? "", t.contester] };
    case "rename":
      return { sujet: t.rename, lignes: [bonjour, t.renameTexte, t.contester] };
    case "hidden":
      return {
        sujet: t.hidden(titre),
        lignes: [bonjour, t.hiddenTexte(titre, m.numero ?? 1, motif), t.contester],
      };
    case "withdrawn":
      return {
        sujet: t.withdrawn(titre),
        lignes: [bonjour, t.withdrawnTexte(titre, motif), t.contester],
      };
  }
}

export function courrielMesure(m: Mesure): Courriel {
  const t = TEXTES[m.langue];
  const { sujet, lignes } = contenu(m);
  const bouton = { texte: t.bouton, lien: DOMAINE + t.chemin };
  const corps = lignes
    .map((l, i) => `<p style="margin: ${i ? 8 : 20}px 0 0">${echapper(l)}</p>`)
    .join("\n      ");
  return {
    sujet: uneLigne(sujet),
    html: cadre(
      m.langue,
      `${corps}\n      ${boutonHtml(bouton)}`,
      `<p style="margin: 20px 0 0; padding-top: 12px; border-top: 1px solid #d8d5ce; font-size: 12px; color: #4a4d52;">${echapper(t.pied)}</p>`,
    ),
    texte: [
      ...lignes,
      `${bouton.texte}${m.langue === "fr" ? "\u202f" : ""}: ${bouton.lien}`,
      `--\n${t.pied}`,
    ].join("\n\n"),
    desabonnement: null,
  };
}

const texte = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

/** La ligne renvoyée par `avis_mesure`, ou null si elle n'a pas la forme attendue. */
export function lireMesure(ligne: unknown): { a: string; mesure: Mesure } | null {
  const l = ligne as Record<string, unknown> | null;
  const a = texte(l?.email);
  const genre = l?.genre;
  if (
    !l ||
    !a ||
    (genre !== "warning" &&
      genre !== "suspension" &&
      genre !== "rename" &&
      genre !== "hidden" &&
      genre !== "withdrawn")
  )
    return null;
  return {
    a,
    mesure: {
      langue: l.langue === "en" ? "en" : "fr",
      nom: texte(l.pseudo) ?? "",
      genre,
      motif: texte(l.motif),
      message: texte(l.message),
      titre: texte(l.titre),
      numero: typeof l.numero === "number" ? l.numero : null,
      fin: texte(l.fin) ? new Date(l.fin as string) : null,
      levee: l.levee === true,
      maintenue: l.maintenue === true,
      reponse: texte(l.reponse),
    },
  };
}
