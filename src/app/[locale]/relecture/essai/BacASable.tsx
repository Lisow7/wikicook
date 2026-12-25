"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { changements, type FicheJson } from "@/lib/domain/edition";
import { Editeur } from "../../modifier/[region]/[slug]/Editeur";
import type { EntreeLexique } from "../../modifier/[region]/[slug]/FeuilleIngredient";
import { Liste } from "../AFaire";
import r from "../a-faire.module.css";
import type { Boite } from "../types";
import { ContexteEnvoi } from "../useEnvoi";
import { boiteEssai, FICHE_ESSAI, MON_ESSAI } from "./exemples";

/**
 * Bac à sable des relecteurs (planche du même nom) : la vraie boîte et le vrai éditeur, avec une
 * fiche inventée. Tout reste dans la page : rien n'est envoyé, ni gardé sur l'appareil.
 */

interface Essai {
  /** Change à chaque « Recommencer » : une décision de l'essai d'avant ne touche plus à rien. */
  tour: number;
  depuis: Date;
  boite: Boite;
  texte: FicheJson;
}

const neuf = (tour: number): Essai => {
  const depuis = new Date();
  return { tour, depuis, boite: boiteEssai(depuis), texte: FICHE_ESSAI };
};

/** Ce que la base aurait fait de cette décision. */
function regler(b: Boite, corps: unknown): Boite {
  const { id, decision, statut } = corps as { id: string; decision?: string; statut?: string };
  return {
    ...b,
    demandes: b.demandes.flatMap((d) =>
      d.id !== id ? [d] : statut === "listed" || statut === "writing" ? [{ ...d, statut }] : [],
    ),
    signalements: b.signalements.filter((s) => s.id !== id),
    propositions:
      decision === "asked"
        ? b.propositions.map((p) => (p.id === id ? { ...p, statut: "asked" } : p))
        : b.propositions.filter((p) => p.id !== id),
  };
}

export function BacASable({
  langue,
  lexique,
}: {
  langue: "fr" | "en";
  lexique: readonly EntreeLexique[];
}) {
  const t = useTranslations("BacASable");
  const [essai, setEssai] = useState<Essai | null>(null);
  const [edite, setEdite] = useState(false);
  const zone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Les dates des exemples partent de maintenant : la page, elle, est construite à l'avance.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- première lecture de l'heure
    setEssai(neuf(1));
  }, []);

  const tour = essai?.tour;
  const envoi = useMemo(
    () => ({
      essai: true,
      envoyer: async (_route: string, corps?: unknown) => {
        setEssai((e) => (e && e.tour === tour ? { ...e, boite: regler(e.boite, corps) } : e));
        return { statut: 200 };
      },
    }),
    [tour],
  );
  const relire = useCallback(async () => true, []);
  const changer = useCallback((modifier: (b: Boite) => Boite) => {
    setEssai((e) => (e ? { ...e, boite: modifier(e.boite) } : e));
  }, []);

  /** Entre la boîte et l'éditeur : la lecture reprend en haut. */
  function montrer(editeur: boolean) {
    setEdite(editeur);
    window.scrollTo(0, 0);
    if (!editeur) requestAnimationFrame(() => zone.current?.focus({ preventScroll: true }));
  }

  function proposer(contenu: FicheJson, motif: string) {
    setEssai((e) => {
      if (!e) return e;
      const boite = regler(e.boite, { id: MON_ESSAI });
      return {
        ...e,
        texte: contenu,
        boite: {
          ...boite,
          propositions: [
            ...boite.propositions,
            {
              id: MON_ESSAI,
              region: "",
              slug: "",
              titre: String(FICHE_ESSAI.titre),
              auteur: "",
              motif,
              categories: [],
              alertes: [],
              urgence: 4,
              statut: "pending",
              cree_le: e.depuis.toISOString(),
              a_jour: true,
              a_moi: true,
              changements: changements(FICHE_ESSAI, contenu),
            },
          ],
        },
      };
    });
    montrer(false);
  }

  if (!essai) return null;
  return (
    <ContexteEnvoi value={envoi}>
      <div className={r.essai}>
        <p>{t("bande")}</p>
        <button
          type="button"
          onClick={() => {
            setEssai(neuf(essai.tour + 1));
            montrer(false);
          }}
        >
          {t("recommencer")}
        </button>
      </div>
      <div ref={zone} tabIndex={-1} className={r.zoneEssai}>
        {edite ? (
          <div className={r.etroit}>
            <button type="button" className={r.lien} onClick={() => montrer(false)}>
              {t("retour")}
            </button>
            <Editeur
              langue={langue}
              fiche={{ id: "essai", titre: String(FICHE_ESSAI.titre), adresse: "", signaler: "" }}
              lexique={lexique}
              essai={{ depart: FICHE_ESSAI, contenu: essai.texte, envoyer: proposer }}
            />
          </div>
        ) : (
          <Liste
            key={essai.tour}
            langue={langue}
            boite={essai.boite}
            lueLe={essai.depuis}
            relire={relire}
            changer={changer}
            pied={
              <>
                <div className={r.boutons}>
                  <button type="button" className={r.contour} onClick={() => montrer(true)}>
                    {t("modifier")}
                  </button>
                </div>
                <p className={r.pied}>
                  <Link href="/relecture" prefetch={false} className={r.lien}>
                    {t("quitter")}
                  </Link>
                </p>
              </>
            }
          />
        )}
      </div>
    </ContexteEnvoi>
  );
}
