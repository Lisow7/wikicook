import { DOMAINE } from "@/config/domaine";
import { boutonHtml, cadre, echapper, type Courriel, type Langue } from "./modeles";

/**
 * E-mails de sécurité (planche « Mon compte ») : ils partent toujours, sans lien de désinscription,
 * car ils protègent le compte. Jamais de publicité. L'adresse d'envoi reçoit les réponses.
 */
export type Securite = "adresseChangee" | "adresseDejaPrise" | "compteSupprime" | "compteInactif";

const CONNEXION = { fr: "/fr/connexion", en: "/en/sign-in" } as const;

const TEXTES = {
  fr: {
    bonjour: "Bonjour,",
    connecter: "Me connecter",
    pied: "wikicook.fr · E-mail de sécurité, envoyé parce qu’il concerne votre compte.",
    adresseChangee: {
      sujet: "Votre adresse a changé",
      lignes: [
        "Votre compte WikiCook utilise maintenant une autre adresse e-mail.",
        "Si ce n’est pas vous, répondez à cet e-mail : nous bloquerons le compte.",
      ],
    },
    adresseDejaPrise: {
      sujet: "Cette adresse a déjà un compte",
      lignes: [
        "Quelqu’un, peut-être vous, a voulu mettre cette adresse sur un autre compte WikiCook. Elle a déjà le sien : rien n’a changé.",
        "Pour l’utiliser ailleurs, connectez-vous avec elle et supprimez d’abord ce compte. Si ce n’est pas vous, il n’y a rien à faire.",
      ],
    },
    compteSupprime: {
      sujet: "Votre compte est supprimé",
      lignes: [
        "C’est fait. Vos modifications publiées restent sur le wiki, signées « ancien membre ». Merci d’avoir cuisiné avec nous.",
        "Si ce n’est pas vous, répondez à cet e-mail.",
      ],
    },
    compteInactif: {
      sujet: "Vous gardez votre compte ?",
      lignes: [
        "Votre dernière visite sur WikiCook date de presque deux ans.",
        "Connectez-vous avant le {date} pour garder votre compte et votre carnet. Sinon, ils seront supprimés. Vos modifications publiées resteront sur le wiki, signées « ancien membre ».",
      ],
    },
  },
  en: {
    bonjour: "Hello,",
    connecter: "Sign in",
    pied: "wikicook.fr · Security email, sent because it is about your account.",
    adresseChangee: {
      sujet: "Your email address has changed",
      lignes: [
        "Your WikiCook account now uses another email address.",
        "If this wasn’t you, reply to this email and we will lock the account.",
      ],
    },
    adresseDejaPrise: {
      sujet: "This address already has an account",
      lignes: [
        "Someone, maybe you, tried to put this address on another WikiCook account. It already has its own: nothing has changed.",
        "To use it elsewhere, sign in with it and delete that account first. If this wasn’t you, there is nothing to do.",
      ],
    },
    compteSupprime: {
      sujet: "Your account has been deleted",
      lignes: [
        "It’s done. Your published edits stay on the wiki, signed “former member”. Thank you for cooking with us.",
        "If this wasn’t you, reply to this email.",
      ],
    },
    compteInactif: {
      sujet: "Do you want to keep your account?",
      lignes: [
        "Your last visit to WikiCook was almost two years ago.",
        "Sign in before {date} to keep your account and your notebook. Otherwise they will be deleted. Your published edits will stay on the wiki, signed “former member”.",
      ],
    },
  },
} as const;

/** « 24 janvier 2029 » : la date limite, dans la langue du compte. */
const enToutesLettres = (jour: Date, langue: Langue): string =>
  new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(jour);

export function courrielSecurite(genre: Securite, langue: Langue, avantLe?: Date): Courriel {
  const t = TEXTES[langue];
  const date = avantLe ? enToutesLettres(avantLe, langue) : "";
  const lignes = t[genre].lignes.map((l) => l.replace("{date}", date));
  const bouton =
    genre === "compteInactif" ? { texte: t.connecter, lien: DOMAINE + CONNEXION[langue] } : null;
  const corps = [t.bonjour, ...lignes]
    .map((l, i) => `<p style="margin: ${i ? 8 : 20}px 0 0">${echapper(l)}</p>`)
    .join("\n      ");
  return {
    sujet: t[genre].sujet,
    html: cadre(
      langue,
      `${corps}\n      ${boutonHtml(bouton)}`,
      `<p style="margin: 20px 0 0; padding-top: 12px; border-top: 1px solid #d8d5ce; font-size: 12px; color: #4a4d52;">${echapper(t.pied)}</p>`,
    ),
    texte: [
      t.bonjour,
      ...lignes,
      ...(bouton ? [`${bouton.texte}${langue === "fr" ? "\u202f" : ""}: ${bouton.lien}`] : []),
      `--\n${t.pied}`,
    ].join("\n\n"),
    desabonnement: null,
  };
}
