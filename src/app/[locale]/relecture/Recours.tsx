"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import { adresseGestion } from "./Agir";
import r from "./a-faire.module.css";
import { Raisons } from "./Raisons";
import type { RecoursMesure } from "./types";
import type { Decision } from "./useDecisions";

/** Quelqu'un conteste une décision de « Gestion » : la maintenir en répondant, ou la défaire. */
export function Recours({
  langue,
  m,
  touches,
  decider,
}: {
  langue: "fr" | "en";
  m: RecoursMesure;
  touches: boolean;
  decider: (d: Decision) => void;
}) {
  const t = useTranslations("Gestion.recours");
  const tr = useTranslations("Relecture");
  const [feuille, setFeuille] = useState(false);
  const lettre = (l: string) => (touches ? <kbd aria-hidden="true">{l}</kbd> : null);
  const raccourci = (l: string) => (touches ? l : undefined);
  const trancher = (maintenir: boolean, reponse = "") =>
    decider({
      id: m.id,
      texte: t(maintenir ? "maintenue" : "annulee"),
      envoyer: (survit) =>
        envoyer(
          "/api/relecture/gestion",
          { action: "recours", id: m.id, maintenir, reponse },
          survit,
        ),
    });

  return (
    <>
      <p className={r.motif}>{tr("citation", { texte: m.texte })}</p>
      {m.message ? <p className={r.meta}>{m.message}</p> : null}
      {m.ancien_nom ? <p className={r.meta}>{t("ancienNom", { nom: m.ancien_nom })}</p> : null}
      <div className={r.boutons}>
        <button
          type="button"
          className={r.contour}
          data-action="non"
          aria-keyshortcuts={raccourci("R")}
          onClick={() => setFeuille(true)}
        >
          {t("maintenir")}
          {lettre("R")}
        </button>
        <button
          type="button"
          className={r.plein}
          data-action="oui"
          aria-keyshortcuts={raccourci("A")}
          onClick={() => trancher(false)}
        >
          {t(`annuler.${m.genre}`)}
          {lettre("A")}
        </button>
      </div>
      <div className={r.liens}>
        <a className={r.lien} href={adresseGestion(langue, { vue: "compte", id: m.compte })}>
          {t("voir", { nom: m.pseudo })}
        </a>
      </div>
      {feuille ? (
        <Raisons
          titre={t("parce")}
          aide={t("aide")}
          champ={t("reponse")}
          raisons={[]}
          fermer={() => setFeuille(false)}
          choisir={(message) => {
            setFeuille(false);
            trancher(true, message);
          }}
        />
      ) : null}
    </>
  );
}
