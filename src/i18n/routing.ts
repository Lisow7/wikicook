import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  // L'en-tête HTTP « Link » de next-intl annonce des adresses fausses pour les slugs traduits
  // (/en/recipes/<région en français>/… = 404) : chaque page donne ses langues dans ses métadonnées.
  alternateLinks: false,
  // Adresses traduites (CA14.4) : /fr/recettes/asie-du-sud/dal-tadka, /en/recipes/south-asia/dal-tadka.
  pathnames: {
    "/": "/",
    "/composants": "/composants",
    "/recherche": { fr: "/recherche", en: "/search" },
    "/avec-ce-que-j-ai": { fr: "/avec-ce-que-j-ai", en: "/what-i-have" },
    "/lexique": { fr: "/lexique", en: "/glossary" },
    "/lexique/[slug]": { fr: "/lexique/[slug]", en: "/glossary/[slug]" },
    "/sauver": { fr: "/sauver-mon-plat", en: "/rescue-my-dish" },
    "/sauver/[souci]": { fr: "/sauver-mon-plat/[souci]", en: "/rescue-my-dish/[souci]" },
    "/ardoise": { fr: "/ardoise", en: "/chalkboard" },
    "/recettes": { fr: "/recettes", en: "/recipes" },
    "/recettes/[region]": { fr: "/recettes/[region]", en: "/recipes/[region]" },
    "/recettes/[region]/[slug]": {
      fr: "/recettes/[region]/[slug]",
      en: "/recipes/[region]/[slug]",
    },
    "/surprends-moi": { fr: "/surprends-moi", en: "/surprise-me" },
    "/ma-semaine": { fr: "/ma-semaine", en: "/my-week" },
    "/carnet": { fr: "/carnet", en: "/notebook" },
    "/ma-table": { fr: "/ma-table", en: "/my-table" },
    "/reglages": { fr: "/reglages", en: "/settings" },
    "/reglages/donnees": { fr: "/reglages/donnees", en: "/settings/data" },
    "/reglages/supprimer": { fr: "/reglages/supprimer", en: "/settings/delete-account" },
    "/reglages/emails": { fr: "/reglages/emails", en: "/settings/emails" },
    "/desabonnement": { fr: "/desabonnement", en: "/unsubscribe" },
    "/connexion": { fr: "/connexion", en: "/sign-in" },
    "/compte": { fr: "/compte", en: "/account" },
    "/compte/nom": { fr: "/compte/nom", en: "/account/name" },
    "/compte/adresse": { fr: "/compte/adresse", en: "/account/email" },
    "/compte/connexions": { fr: "/compte/connexions", en: "/account/sign-in-methods" },
    "/compte/deconnexion": { fr: "/compte/deconnexion", en: "/account/sign-out" },
    "/compte/bienvenue": { fr: "/compte/bienvenue", en: "/account/welcome" },
    "/signaler": { fr: "/signaler", en: "/report" },
    "/signaler/[region]/[slug]": { fr: "/signaler/[region]/[slug]", en: "/report/[region]/[slug]" },
    "/signaler/lexique/[slug]": {
      fr: "/signaler/lexique/[slug]",
      en: "/report/glossary/[slug]",
    },
    "/participation": { fr: "/participation", en: "/my-activity" },
    "/relecture": { fr: "/relecture", en: "/review" },
    "/relecture/gestion": { fr: "/relecture/gestion", en: "/review/management" },
    "/relecture/essai": { fr: "/relecture/essai", en: "/review/practice" },
    "/historique/[region]/[slug]": {
      fr: "/historique/[region]/[slug]",
      en: "/history/[region]/[slug]",
    },
    "/modifier/[region]/[slug]": { fr: "/modifier/[region]/[slug]", en: "/edit/[region]/[slug]" },
    // Pages fixes (CA13.1).
    "/mentions-legales": { fr: "/mentions-legales", en: "/legal-notice" },
    "/confidentialite": { fr: "/confidentialite", en: "/privacy" },
    "/conditions": { fr: "/conditions", en: "/terms" },
    "/regles": { fr: "/regles", en: "/community-rules" },
    "/comment-on-verifie": { fr: "/comment-on-verifie", en: "/how-we-check" },
    "/securite-en-cuisine": { fr: "/securite-en-cuisine", en: "/kitchen-safety" },
    "/accessibilite": { fr: "/accessibilite", en: "/accessibility" },
    "/aide": { fr: "/aide", en: "/help" },
    "/a-propos": { fr: "/a-propos", en: "/about" },
    // Gardée par le service worker : montrée quand une page manque sans réseau.
    "/hors-ligne": { fr: "/hors-ligne", en: "/offline" },
    "/cuisiner/[region]/[slug]": {
      fr: "/cuisiner/[region]/[slug]",
      en: "/cook/[region]/[slug]",
    },
  },
});

export type Locale = (typeof routing.locales)[number];
