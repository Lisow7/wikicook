"use client";

import { useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import { NOM_DU_SITE } from "@/config/site";
import { chiffres, texte, titre } from "@/styles/polices";
import "../../app/globals.css";
import { Panne, type PropsPanne } from "./Panne";

const TEXTES = { fr: { Panne: fr.Panne }, en: { Panne: en.Panne } };

/** Thème et taille du texte choisis sur l'appareil : posés sur l'ancien <html>, repris sur le nouveau. */
function reglages(): Record<string, string> {
  if (typeof document === "undefined") return {};
  return Object.fromEntries(
    [...document.documentElement.attributes]
      .filter((a) => a.name.startsWith("data-"))
      .map((a) => [a.name, a.value]),
  );
}

/**
 * La page de panne de tout le site, même quand la mise en page commune est tombée : elle apporte
 * tout, textes et police compris.
 */
export function PanneGenerale(props: PropsPanne) {
  const [attributs] = useState(reglages);
  const [langue] = useState<"fr" | "en">(() =>
    typeof window !== "undefined" && window.location.pathname.startsWith("/en") ? "en" : "fr",
  );
  return (
    <html
      lang={langue}
      className={`${titre.variable} ${texte.variable} ${chiffres.variable}`}
      {...attributs}
      suppressHydrationWarning
    >
      <head>
        <title>{`${TEXTES[langue].Panne.titre} · ${NOM_DU_SITE}`}</title>
      </head>
      <body>
        <NextIntlClientProvider locale={langue} messages={TEXTES[langue]}>
          <Panne {...props} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
