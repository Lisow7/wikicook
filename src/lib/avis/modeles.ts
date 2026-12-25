import { DOMAINE } from "@/config/domaine";
import { regionParId } from "@/lib/contenu/regions";

/**
 * Les deux e-mails du site (planche J6 A7), en français ou en anglais selon le profil.
 * Texte simple, aucune image ni pistage. Chaque e-mail porte son lien « ne plus recevoir »
 * (page de confirmation) ; l'en-tête List-Unsubscribe pointe vers la désinscription en un clic.
 */

export type Langue = "fr" | "en";
export type TypeAvis = "signalement" | "modifications";
export type Decision = "validated" | "asked" | "refused";

/** `desabonnement` : l'adresse en un clic, ou null pour un e-mail de sécurité, qui part toujours. */
export type Courriel = {
  sujet: string;
  html: string;
  texte: string;
  desabonnement: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEGMENT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function echapper(texte: string): string {
  return texte
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Une ligne d'en-tête ou un sujet : pas de retour à la ligne, longueur bornée. */
function uneLigne(texte: string, max = 120): string {
  const t = texte.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Adresses traduites (src/i18n/routing.ts). */
const CHEMINS = {
  fr: { recettes: "recettes", participation: "participation", desabonnement: "desabonnement" },
  en: { recettes: "recipes", participation: "my-activity", desabonnement: "unsubscribe" },
} as const;

export function lienDesabonnement(jeton: string, quoi: TypeAvis, langue: Langue): string {
  if (!UUID.test(jeton)) throw new Error("jeton invalide");
  return `${DOMAINE}/${langue}/${CHEMINS[langue].desabonnement}?j=${jeton}&t=${quoi}`;
}

export function lienUnClic(jeton: string, quoi: TypeAvis): string {
  if (!UUID.test(jeton)) throw new Error("jeton invalide");
  return `${DOMAINE}/api/avis/desabonner?j=${jeton}&t=${quoi}`;
}

function lienFiche(langue: Langue, region: string | null, slug: string | null): string | null {
  const r = region ? regionParId(region) : undefined;
  if (!r || !slug || !SEGMENT.test(slug)) return null;
  return `${DOMAINE}/${langue}/${CHEMINS[langue].recettes}/${r[langue].slug}/${slug}`;
}

const TEXTES = {
  fr: {
    bonjour: "Bonjour,",
    citation: "Réponse du relecteur",
    voirFiche: "Voir la fiche",
    voirParticipation: "Voir ma participation",
    neplus: "Ne plus recevoir ces e-mails",
    unClic: "un clic suffit",
    pied: "wikicook.fr · Vous recevez cet e-mail parce que vous l’avez activé dans Mon compte > E-mails.",
    signalementSujet: (code: string) => `Votre signalement ${code} est corrigé`,
    signalementCorps: (titre: string) =>
      `Merci ! Vous aviez signalé une erreur sur ${titre}. Elle est corrigée.`,
    signalementSans: "Merci ! L’erreur que vous aviez signalée est corrigée.",
    sujet: {
      validated: (t: string) => `Votre modification de ${t} est publiée`,
      asked: (t: string) => `Une question sur votre modification de ${t}`,
      refused: (t: string) => `Votre modification de ${t} n’a pas été retenue`,
    },
    corps: {
      validated: (t: string) => `Merci ! Votre modification de ${t} a été relue et publiée.`,
      asked: (t: string) =>
        `Un relecteur a une question sur votre modification de ${t}. Vous pouvez lui répondre depuis « Ma participation ».`,
      refused: (t: string) =>
        `Votre modification de ${t} n’a pas été retenue. Merci d’avoir proposé. Vous pouvez contester ce choix depuis « Ma participation ».`,
    },
  },
  en: {
    bonjour: "Hello,",
    citation: "Reviewer’s reply",
    voirFiche: "See the recipe",
    voirParticipation: "See my contributions",
    neplus: "Stop these emails",
    unClic: "one click is enough",
    pied: "wikicook.fr · You get this email because you turned it on in My account > Emails.",
    signalementSujet: (code: string) => `Your report ${code} has been fixed`,
    signalementCorps: (titre: string) =>
      `Thank you! You reported a mistake in ${titre}. It has been fixed.`,
    signalementSans: "Thank you! The mistake you reported has been fixed.",
    sujet: {
      validated: (t: string) => `Your edit to ${t} is live`,
      asked: (t: string) => `A question about your edit to ${t}`,
      refused: (t: string) => `Your edit to ${t} was not accepted`,
    },
    corps: {
      validated: (t: string) => `Thank you! Your edit to ${t} was reviewed and published.`,
      asked: (t: string) =>
        `A reviewer has a question about your edit to ${t}. You can answer from “My contributions”.`,
      refused: (t: string) =>
        `Your edit to ${t} was not accepted. Thank you for suggesting it. You can challenge this decision from “My activity”.`,
    },
  },
} as const;

type Bloc = {
  langue: Langue;
  phrase: string;
  /** Le titre de la fiche, mis en gras dans la phrase (déjà présent dans `phrase`). */
  titre: string | null;
  citation: string | null;
  bouton: { texte: string; lien: string } | null;
  desabonnement: string;
};

export function boutonHtml(bouton: { texte: string; lien: string } | null): string {
  if (!bouton) return "";
  return `<p style="margin: 20px 0 0"><a href="${echapper(bouton.lien)}" style="display: inline-block; padding: 12px 20px; background: #121417; color: #efede8; border-radius: 12px; font-weight: bold; text-decoration: none;">${echapper(bouton.texte)}</a></p>`;
}

/** La même feuille pour tous les e-mails du site. `corps` et `pied` : du HTML déjà échappé. */
export function cadre(langue: Langue, corps: string, pied: string): string {
  return `<!doctype html>
<html lang="${langue}">
  <body style="margin: 0; padding: 24px; background: #efede8; color: #121417; font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.5;">
    <div style="max-width: 480px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #d8d5ce; border-radius: 12px;">
      <p style="margin: 0; font-size: 22px; font-weight: bold">WikiCook<span style="color: #e9a21b">.</span></p>
      ${corps}
      ${pied}
    </div>
  </body>
</html>
`;
}

function enHtml(b: Bloc): string {
  const t = TEXTES[b.langue];
  let phrase = echapper(b.phrase);
  if (b.titre) {
    const titre = echapper(b.titre);
    phrase = phrase.replace(titre, `<strong>${titre}</strong>`);
  }
  const citation = b.citation
    ? `<p style="margin: 16px 0 0; padding: 12px; background: #efede8; border-radius: 10px;">${echapper(t.citation)}&#160;: « ${echapper(b.citation)} »</p>`
    : "";
  const pied = `<p style="margin: 20px 0 0; padding-top: 12px; border-top: 1px solid #d8d5ce; font-size: 13px; color: #4a4d52;"><a href="${echapper(b.desabonnement)}" style="color: #121417;">${echapper(t.neplus)}</a> · ${echapper(t.unClic)}</p>
      <p style="margin: 8px 0 0; font-size: 12px; color: #4a4d52;">${echapper(t.pied)}</p>`;
  return cadre(
    b.langue,
    `<p style="margin: 20px 0 0">${echapper(t.bonjour)}</p>
      <p style="margin: 8px 0 0">${phrase}</p>
      ${citation}
      ${boutonHtml(b.bouton)}`,
    pied,
  );
}

function enTexte(b: Bloc): string {
  const t = TEXTES[b.langue];
  const lignes = [t.bonjour, "", b.phrase];
  if (b.citation) lignes.push("", `${t.citation} : « ${b.citation} »`);
  if (b.bouton) lignes.push("", `${b.bouton.texte} : ${b.bouton.lien}`);
  lignes.push("", "--", `${t.neplus} : ${b.desabonnement}`, t.pied);
  return lignes.join("\n");
}

export type DonneesSignalement = {
  langue: Langue;
  jeton: string;
  code: string;
  region: string | null;
  slug: string | null;
  titre: string | null;
  reponse: string | null;
};

/** « Votre signalement #XXXX-XXXX est corrigé » (planche J6 A7). */
export function courrielSignalement(d: DonneesSignalement): Courriel {
  const t = TEXTES[d.langue];
  const titre = d.titre ? uneLigne(d.titre, 80) : null;
  const fiche = lienFiche(d.langue, d.region, d.slug);
  const b: Bloc = {
    langue: d.langue,
    phrase: titre ? t.signalementCorps(titre) : t.signalementSans,
    titre,
    citation: d.reponse?.trim() ? d.reponse.trim().slice(0, 1000) : null,
    bouton: fiche ? { texte: t.voirFiche, lien: fiche } : null,
    desabonnement: lienDesabonnement(d.jeton, "signalement", d.langue),
  };
  return {
    sujet: uneLigne(t.signalementSujet(uneLigne(d.code, 20))),
    html: enHtml(b),
    texte: enTexte(b),
    desabonnement: lienUnClic(d.jeton, "signalement"),
  };
}

export type DonneesProposition = {
  langue: Langue;
  jeton: string;
  decision: Decision;
  region: string | null;
  slug: string | null;
  titre: string;
  motif: string | null;
};

/** Réponse d'un relecteur à une modification : publiée, question ou refus. */
export function courrielProposition(d: DonneesProposition): Courriel {
  const t = TEXTES[d.langue];
  const titre = uneLigne(d.titre, 80);
  const fiche = lienFiche(d.langue, d.region, d.slug);
  const bouton =
    d.decision === "validated" && fiche
      ? { texte: t.voirFiche, lien: fiche }
      : {
          texte: t.voirParticipation,
          lien: `${DOMAINE}/${d.langue}/${CHEMINS[d.langue].participation}`,
        };
  const b: Bloc = {
    langue: d.langue,
    phrase: t.corps[d.decision](titre),
    titre,
    citation: d.motif?.trim() ? d.motif.trim().slice(0, 1000) : null,
    bouton,
    desabonnement: lienDesabonnement(d.jeton, "modifications", d.langue),
  };
  return {
    sujet: uneLigne(t.sujet[d.decision](titre)),
    html: enHtml(b),
    texte: enTexte(b),
    desabonnement: lienUnClic(d.jeton, "modifications"),
  };
}
