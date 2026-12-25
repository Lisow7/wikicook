"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import r from "./a-faire.module.css";
import { Raisons } from "./Raisons";
import type { DemandeDeRecette } from "./types";
import type { Decision } from "./useDecisions";
import { useEnvoi } from "./useEnvoi";

const ECARTER = ["plat", "vague", "deja", "spam"] as const;

/** Une recette demandée : l'afficher à l'ardoise, la réunir avec ce qui lui ressemble, l'écarter. */
export function DemandeDePlat({
  d,
  touches,
  decider,
}: {
  d: DemandeDeRecette;
  touches: boolean;
  decider: (decision: Decision) => void;
}) {
  const t = useTranslations("Relecture");
  const { envoyer } = useEnvoi();
  const [ecarter, setEcarter] = useState(false);
  const lettre = (l: string) => (touches ? <kbd aria-hidden="true">{l}</kbd> : null);
  const raccourci = (l: string) => (touches ? l : undefined);
  const envoi = (corps: { statut: string } & Record<string, string>, texte: string) =>
    decider({
      id: d.id,
      texte,
      envoyer: (survit) => envoyer("/api/relecture/demande", { id: d.id, ...corps }, survit),
    });
  const { proche, proche_nom: autre, recette, recette_nom: enLigne } = d;
  const afficher = () => envoi({ statut: "listed" }, t("plat.affichee", { nom: d.nom }));
  const [oui, faire] =
    recette && enLigne
      ? [
          t("plat.cEst", { nom: enLigne }),
          () => envoi({ statut: "published", recette }, t("plat.reliee", { nom: enLigne })),
        ]
      : proche && autre
        ? [
            t("plat.reunir", { nom: autre }),
            () => envoi({ statut: "merged", vers: proche }, t("plat.reunie", { nom: autre })),
          ]
        : [t("plat.afficher"), afficher];
  const ressemble = Boolean((recette && enLigne) || (proche && autre));

  return (
    <>
      {ressemble ? (
        <p className={r.motif}>
          {recette && enLigne
            ? t("plat.ressembleRecette", { nom: enLigne })
            : t("plat.ressembleDemande", { nom: autre ?? "" })}
        </p>
      ) : null}
      <div className={r.boutons}>
        <button
          type="button"
          className={r.contour}
          data-action="non"
          aria-keyshortcuts={raccourci("R")}
          onClick={() => setEcarter(true)}
        >
          {t("plat.ecarter")}
          {lettre("R")}
        </button>
        {ressemble ? (
          <button type="button" className={r.contour} onClick={afficher}>
            {t("plat.afficherAPart")}
          </button>
        ) : null}
        <button
          type="button"
          className={r.plein}
          data-action="oui"
          aria-keyshortcuts={raccourci("A")}
          onClick={faire}
        >
          {oui}
          {lettre("A")}
        </button>
      </div>
      {ecarter ? <Ecarter d={d} decider={decider} fermer={() => setEcarter(false)} /> : null}
    </>
  );
}

/** « Écarter, parce que… » : la personne lit la raison dans « Ma participation ». */
export function Ecarter({
  d,
  decider,
  fermer,
}: {
  d: DemandeDeRecette;
  decider: (decision: Decision) => void;
  fermer: () => void;
}) {
  const t = useTranslations("Relecture");
  const { essai, envoyer } = useEnvoi();
  return (
    <Raisons
      titre={t("plat.ecarterParce")}
      aide={t(essai ? "essai.aidePersonne" : "aidePersonne")}
      raisons={ECARTER.map((cle) => ({
        cle,
        titre: t(`plat.raisons.${cle}`),
        texte: t(`plat.raisonsTextes.${cle}`),
      }))}
      fermer={fermer}
      choisir={(reponse, x) => {
        fermer();
        decider({
          id: d.id,
          texte: t("plat.ecartee", { raison: (x?.titre ?? "").toLowerCase() }),
          envoyer: (survit) =>
            envoyer("/api/relecture/demande", { id: d.id, statut: "refused", reponse }, survit),
        });
      }}
    />
  );
}
