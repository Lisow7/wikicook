import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NOM_DU_SITE, OUVERT_AUX_MOTEURS, URL_DU_SITE } from "@/config/site";
import { LOCALE_PARTAGE } from "@/lib/referencement/adresses";
import { SCRIPT_APPAREIL } from "@/lib/appareil/apparence";
import { routing } from "@/i18n/routing";
import { imageDuSite } from "@/lib/referencement/images";
import { chiffres, texte, titre } from "@/styles/polices";
import "../globals.css";

/** Textes servis seulement par leurs pages (voir `TextesDePage`), ou jamais au navigateur. */
const TEXTES_A_PART = [
  "Moteurs",
  "Navigation",
  "Lexique",
  "Region",
  "Toutes",
  "Ardoise",
  "Etiquettes",
  "MaTable",
  "Signaler",
  "Participation",
  "Modifier",
  "Relecture",
  "Gestion",
  "Motifs",
  "Historique",
  "Noter",
  "MonCompte",
  "Donnees",
  "Lisible",
];

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  return {
    title: { default: NOM_DU_SITE, template: `%s · ${NOM_DU_SITE}` },
    description: t("description"),
    metadataBase: new URL(URL_DU_SITE),
    // Aperçu d'un lien partagé (Discord, WhatsApp…) : Next.js y met le titre et la description de la
    // page. Une fiche a le sien, avec sa photo.
    openGraph: {
      type: "website",
      siteName: NOM_DU_SITE,
      locale: LOCALE_PARTAGE[hasLocale(routing.locales, locale) ? locale : routing.defaultLocale],
      images: [imageDuSite(hasLocale(routing.locales, locale) ? locale : routing.defaultLocale)],
    },
    // Rien n'est indexé avant l'ouverture publique ; les pages privées gardent leur propre « noindex ».
    robots: OUVERT_AUX_MOTEURS
      ? { index: true, follow: true, "max-image-preview": "large" }
      : { index: false, follow: false },
    // Application installable (CA11.1) : icône d'écran d'accueil de l'iPhone.
    icons: { apple: "/icones/icone-apple-180.png" },
    appleWebApp: { capable: true, title: NOM_DU_SITE, statusBarStyle: "default" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efede8" },
    { media: "(prefers-color-scheme: dark)", color: "#131518" },
  ],
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Les textes envoyés au navigateur partent dans chaque page : ceux de « Signaler » et de
  // « Ma participation » ne vont qu'à ces pages (leur propre fournisseur), pas à la fiche.
  const messages = Object.fromEntries(
    Object.entries(await getMessages()).filter(([cle]) => !TEXTES_A_PART.includes(cle)),
  );

  return (
    <html
      lang={locale}
      className={`${titre.variable} ${texte.variable} ${chiffres.variable}`}
      // Le script ci-dessous pose thème, taille du texte et pastille avant React : attendu.
      suppressHydrationWarning
    >
      <head>
        {/* Exception justifiée (DECISIONS.md) : texte fixe du code, aucune donnée extérieure. */}
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_APPAREIL }} />
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
