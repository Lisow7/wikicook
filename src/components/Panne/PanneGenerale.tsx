"use client";

import { useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import { chiffres, texte, titre } from "@/styles/polices";
import "../../app/globals.css";
import { Panne, type PropsPanne } from "./Panne";

const TEXTES = { fr: { Panne: fr.Panne }, en: { Panne: en.Panne } };

/** La mise en page elle-même est tombée : cette page apporte tout, textes et police compris. */
export function PanneGenerale(props: PropsPanne) {
  const [langue, setLangue] = useState<"fr" | "en">("fr");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la langue vient de l'adresse
    if (window.location.pathname.startsWith("/en")) setLangue("en");
  }, []);
  return (
    <html lang={langue} className={`${titre.variable} ${texte.variable} ${chiffres.variable}`}>
      <body>
        <NextIntlClientProvider key={langue} locale={langue} messages={TEXTES[langue]}>
          <Panne {...props} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
