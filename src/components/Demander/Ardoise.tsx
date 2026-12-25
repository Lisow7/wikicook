"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { voixAffichees, type DemandeAffichee } from "@/lib/domain/demandes";
import { Formulaire } from "./Formulaire";
import { useDemandes, type Demandee, type Raison } from "./useDemandes";
import styles from "./Demander.module.css";

/** Ce que devient la dernière demande. */
type Note = { nom: string; statut: Demandee["statut"] };

/**
 * L'ardoise (planche « Toutes les recettes ») : les recettes demandées, un bouton « Moi aussi », et
 * la feuille pour en demander une. `/ardoise?plat=pho`, depuis la recherche, ouvre la feuille.
 */
export function Ardoise({
  demandes,
  langue,
  cleSite,
}: {
  demandes: readonly DemandeAffichee[];
  langue: "fr" | "en";
  cleSite: string;
}) {
  const t = useTranslations("Ardoise");
  const { carnet, maintenant, zone, voter, demander } = useDemandes(cleSite, langue);
  const [feuille, setFeuille] = useState<{ depart: string } | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [echec, setEchec] = useState<{ id: string; raison: Raison } | null>(null);
  /** Le réseau est revenu, mais la demande gardée ne part toujours pas. */
  const [panne, setPanne] = useState<Raison | null>(null);
  const bilan = useRef<HTMLDivElement>(null);
  const attente = carnet.attente;

  useEffect(() => {
    const plat = new URLSearchParams(window.location.search).get("plat");
    if (plat === null) return;
    // L'adresse redevient celle de l'ardoise : recharger ou revenir ne rouvre pas la feuille.
    window.history.replaceState(window.history.state, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'adresse
    setFeuille({ depart: plat.slice(0, 80) });
  }, []);

  const envoyer = useCallback(
    async (nom: string, pays: string, site = ""): Promise<Raison | null> => {
      const r = await demander(nom, pays, site);
      if (r.ok) setNote({ nom, statut: r.corps.statut });
      else if (r.raison === "horsLigne") setNote(null);
      else return r.raison;
      // La feuille se ferme : la réponse est en haut de l'ardoise.
      requestAnimationFrame(() => bilan.current?.scrollIntoView({ block: "center" }));
      return null;
    },
    [demander],
  );

  // Une demande écrite sans réseau part toute seule quand il revient, ou à la visite suivante.
  useEffect(() => {
    if (!attente) return;
    const partir = () => void envoyer(attente.nom, attente.pays).then(setPanne);
    if (navigator.onLine) partir();
    window.addEventListener("online", partir);
    return () => window.removeEventListener("online", partir);
  }, [attente, envoyer]);

  return (
    <>
      <div ref={bilan} role="status">
        {attente ? (
          <p className={styles.note}>
            <strong>{panne ? t(`echecs.${panne}`) : t("attenteTitre")}</strong>{" "}
            {t("attenteTexte", { nom: attente.nom })} {panne ? null : t("attenteSuite")}
          </p>
        ) : note ? (
          <p className={styles.note}>
            {note.statut === "pending" ? (
              <>
                <strong>{t("noteeTitre", { nom: note.nom })}</strong> {t("noteeTexte")}
              </>
            ) : note.statut === "published" ? (
              <>
                <strong>{t("enLigneTitre", { nom: note.nom })}</strong>{" "}
                <Link prefetch={false} href={{ pathname: "/recherche", query: { q: note.nom } }}>
                  {t("enLigneLien")}
                </Link>
              </>
            ) : (
              <>
                <strong>{t("dejaTitre", { nom: note.nom })}</strong> {t("dejaTexte")}
              </>
            )}
          </p>
        ) : null}
      </div>
      {demandes.length === 0 ? (
        <p>{t("vide")}</p>
      ) : (
        <ol className={styles.liste}>
          {demandes.map((d) => {
            const moi = carnet.voix[d.id]?.moi ?? false;
            const n = voixAffichees(d, carnet, maintenant);
            return (
              <li key={d.id}>
                <div>
                  <strong id={`d-${d.id}`}>{d.nom}</strong>
                  {d.pays ? <small>{d.pays}</small> : null}
                </div>
                {d.statut === "writing" ? (
                  <em>{t("enTrain")}</em>
                ) : (
                  <button
                    type="button"
                    aria-pressed={moi}
                    aria-describedby={`d-${d.id}`}
                    onClick={() => {
                      setEchec(null);
                      void voter(d.id, !moi, n).then(
                        (raison) => raison && setEchec({ id: d.id, raison }),
                      );
                    }}
                  >
                    <span>{n}</span> {t(moi ? "jeLaVeux" : "moiAussi")}
                  </button>
                )}
                {echec?.id === d.id ? (
                  <p role="alert" className={styles.echec}>
                    {t(`echecs.${echec.raison}`)}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
      <button type="button" className={styles.go} onClick={() => setFeuille({ depart: "" })}>
        {t(demandes.length ? "demanderAutre" : "demanderPremiere")}
      </button>
      <p className={styles.suivre}>
        <Link prefetch={false} href="/participation">
          {t("suivre")}
        </Link>
      </p>
      <div ref={zone} />
      {feuille ? (
        <Formulaire
          depart={feuille.depart}
          demandes={demandes}
          langue={langue}
          envoyer={envoyer}
          fermer={() => setFeuille(null)}
        />
      ) : null}
    </>
  );
}
