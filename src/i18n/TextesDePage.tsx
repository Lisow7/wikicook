import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

/**
 * Textes envoyés au navigateur pour une seule page (« Signaler », « Ma participation ») : la mise
 * en page commune ne les envoie pas, pour ne pas alourdir les autres pages (fiche : budget serré).
 */
export async function TextesDePage({
  espaces,
  children,
}: {
  espaces: readonly string[];
  children: ReactNode;
}) {
  const tout = await getMessages();
  const messages = Object.fromEntries(
    Object.entries(tout).filter(([cle]) => espaces.includes(cle)),
  );
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
