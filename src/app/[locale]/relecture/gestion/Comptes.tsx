"use client";

import { useEffect, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  A_REMPLIR,
  DUREES,
  finDe,
  lettreSuspension,
  modeleAvertissement,
  MOTIFS_SUSPENSION,
  nomNeutre,
  type Duree,
  type MotifSuspension,
} from "@/lib/domain/gestion";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { Agir } from "../Agir";
import { clore, Feuille } from "../Feuille";
import g from "./gestion.module.css";
import { Attendre, geste, Titre, useDates, useGestion, useLecture } from "./outils";
import type { Compte, CompteResume, Ecrit, MesureDuCompte } from "./types";

/** Les comptes (planche « Garder la main ») : qui, ce qui s'est passé, puis ce qu'on peut faire. */

export function Comptes() {
  const t = useTranslations("Gestion.comptes");
  const { aller } = useGestion();
  const { jour, jusque } = useDates();
  const id = useId();
  // « Voir le compte de Zo », depuis « À faire », arrive avec le nom déjà cherché.
  const depart = useSearchParams().get("q") ?? "";
  const [saisie, setSaisie] = useState(depart);
  const [cherche, setCherche] = useState(depart);
  const lecture = useLecture<CompteResume[]>(
    `vue=comptes&${new URLSearchParams({ q: cherche }).toString()}`,
  );

  useEffect(() => {
    const attente = setTimeout(() => setCherche(saisie.trim().slice(0, 60)), 300);
    return () => clearTimeout(attente);
  }, [saisie]);

  const groupe = (titre: string, comptes: CompteResume[]) =>
    comptes.length === 0 ? null : (
      <section>
        <h3 className={r.rubrique}>
          {titre} <span>{comptes.length}</span>
        </h3>
        <ul className={r.lignes}>
          {comptes.map((c) => (
            <li key={c.id}>
              <button type="button" className={g.ligne} onClick={() => aller("compte", c.id)}>
                <strong>{c.pseudo}</strong>
                <small className={r.meta}>
                  {c.suspendu
                    ? jusque(c.fin)
                    : c.averti_le
                      ? t("avertiLe", { date: jour(c.averti_le) })
                      : t("creeLe", { date: jour(c.cree_le) })}
                </small>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <>
      <div className={styles.champ}>
        <label htmlFor={id}>{t("chercher")}</label>
        <input
          id={id}
          type="search"
          autoComplete="off"
          maxLength={60}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
        />
      </div>
      <Attendre lecture={lecture}>
        {(comptes) =>
          comptes.length === 0 ? (
            <p className={styles.sous} role="status">
              {t(cherche ? "aucun" : "personne")}
            </p>
          ) : cherche ? (
            groupe(t("trouves"), comptes)
          ) : (
            <>
              {groupe(
                t("suspendus"),
                comptes.filter((c) => c.suspendu),
              )}
              {groupe(
                t("avertis"),
                comptes.filter((c) => !c.suspendu),
              )}
            </>
          )
        }
      </Attendre>
    </>
  );
}

const enAttente = (caches: ReadonlySet<string>, compte: string) =>
  [...caches].some((id) => id.startsWith(`${compte}:`));

export function VoirCompte({ id }: { id: string }) {
  const lecture = useLecture<Compte>(`vue=compte&id=${id}`);
  return <Attendre lecture={lecture}>{(c) => <Fiche c={c} />}</Attendre>;
}

function Fiche({ c }: { c: Compte }) {
  const t = useTranslations("Gestion.compte");
  const tg = useTranslations("Gestion");
  const tm = useTranslations("Motifs");
  const { aller, decisions } = useGestion();
  const { jour, jusque } = useDates();
  const [feuille, setFeuille] = useState<"avertir" | "renommer" | null>(null);

  const suspension = c.suspendu
    ? c.mesures.find((m) => m.genre === "suspension" && !m.levee_le)
    : undefined;
  const averti = c.mesures.some((m) => m.genre === "warning" && !m.levee_le);
  const attend = enAttente(decisions.caches, c.id);
  const motif = (m: MesureDuCompte) => (m.motif ? tm(m.motif) : "");

  const libelle = (m: MesureDuCompte) =>
    t(`mesures.${m.genre}`, { motif: motif(m), titre: m.titre ?? "", numero: m.numero ?? 0 });
  const detail = (m: MesureDuCompte) =>
    [
      jour(m.le),
      m.genre === "suspension" ? jusque(m.fin) : "",
      m.levee_le ? t("levee", { date: jour(m.levee_le) }) : "",
      m.genre === "warning" ? t(m.lue ? "lu" : "pasLu") : "",
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <>
      <Titre>{c.pseudo}</Titre>
      <p className={r.meta}>
        {t("resume", { date: jour(c.cree_le), n: c.modifications, refusees: c.refusees })}
        {c.role === "member" ? "" : ` · ${t(`roles.${c.role}`)}`}
      </p>

      {suspension ? (
        <div className={g.avis}>
          <strong>{t("suspendu", { fin: jusque(suspension.fin) })}</strong>
          <p>{t("motif", { motif: motif(suspension) })}</p>
          {attend ? null : (
            <div className={r.boutons}>
              <button
                type="button"
                className={r.contour}
                onClick={() =>
                  decisions.decider({
                    id: `${c.id}:lever`,
                    texte: tg("faits.leve"),
                    envoyer: geste({ action: "lever", compte: c.id }),
                  })
                }
              >
                {t("lever")}
              </button>
            </div>
          )}
        </div>
      ) : null}

      <h3 className={r.rubrique}>{t("passe")}</h3>
      {c.mesures.length === 0 && c.refusees === 0 ? (
        <p className={styles.sous}>{t("rien")}</p>
      ) : (
        <ul className={r.lignes}>
          {c.mesures.map((m) => (
            <li key={m.id} className={r.rangee}>
              <span>
                <strong>{libelle(m)}</strong>
                <small className={r.meta}>{detail(m)}</small>
                {m.message ? <span className={g.message}>{m.message}</span> : null}
              </span>
            </li>
          ))}
          {c.refusees > 0 && c.refusees_depuis && c.refusees_jusqu_au ? (
            <li className={r.rangee}>
              <span>
                <strong>{t("refusees", { n: c.refusees })}</strong>
                <small className={r.meta}>
                  {jour(c.refusees_depuis) === jour(c.refusees_jusqu_au)
                    ? t("leJour", { de: jour(c.refusees_depuis) })
                    : t("entre", { de: jour(c.refusees_depuis), a: jour(c.refusees_jusqu_au) })}
                </small>
              </span>
            </li>
          ) : null}
        </ul>
      )}
      <button type="button" className={r.lien} onClick={() => aller("ecrits", c.id)}>
        {t("tout")}
      </button>

      {c.role === "admin" ? (
        <p className={styles.aide}>{t("admin")}</p>
      ) : attend ? (
        <p className={styles.aide}>{tg("enAttente")}</p>
      ) : (
        <>
          {c.suspendu ? null : (
            <>
              {/* « Avertir » passe devant tant que la personne n'a pas été avertie. */}
              <div className={r.boutons}>
                <button
                  type="button"
                  className={averti ? r.contour : r.plein}
                  onClick={() => setFeuille("avertir")}
                >
                  {t("avertir")}
                </button>
                <button
                  type="button"
                  className={averti ? r.plein : r.contour}
                  onClick={() => aller("suspendre", c.id)}
                >
                  {t("suspendre")}
                </button>
              </div>
              {averti ? null : <p className={styles.aide}>{t("premier")}</p>}
            </>
          )}
          <button type="button" className={r.lien} onClick={() => setFeuille("renommer")}>
            {t("nom")}
          </button>
        </>
      )}
      {feuille === "avertir" ? (
        <Avertir c={c} fermer={() => setFeuille(null)} />
      ) : feuille === "renommer" ? (
        <Renommer c={c} fermer={() => setFeuille(null)} />
      ) : null}
    </>
  );
}

const langueDe = (c: Compte) => (c.langue === "en" ? "en" : "fr");

function Avertir({ c, fermer }: { c: Compte; fermer: () => void }) {
  const t = useTranslations("Gestion");
  const { decisions } = useGestion();
  const id = useId();
  const [texte, setTexte] = useState(() => modeleAvertissement(c.pseudo, langueDe(c)));
  const [erreur, setErreur] = useState<"trou" | "vide" | null>(null);

  return (
    <Feuille titre={t("avertir.titre", { nom: c.pseudo })} aide={t("avertir.aide")} fermer={fermer}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const message = texte.trim();
          if (message.length < 3) return setErreur("vide");
          if (message.includes(A_REMPLIR)) return setErreur("trou");
          clore(e);
          decisions.decider({
            id: `${c.id}:avertir`,
            texte: t("faits.averti"),
            envoyer: geste({ action: "avertir", compte: c.id, message }),
          });
        }}
      >
        <div className={styles.champ}>
          <label htmlFor={id}>{t("avertir.champ")}</label>
          <textarea
            id={id}
            rows={6}
            maxLength={1000}
            lang={langueDe(c)}
            value={texte}
            aria-invalid={erreur !== null}
            aria-describedby={erreur ? `${id}e` : undefined}
            onChange={(e) => {
              setTexte(e.target.value);
              setErreur(null);
            }}
          />
          {erreur ? (
            <p id={`${id}e`} className={styles.erreur} role="alert">
              {t(`avertir.${erreur}`)}
            </p>
          ) : null}
        </div>
        <div className={r.boutons}>
          <button type="button" className={r.contour} onClick={clore}>
            {t("agir.fermer")}
          </button>
          <button type="submit" className={r.plein}>
            {t("avertir.envoyer")}
          </button>
        </div>
      </form>
    </Feuille>
  );
}

function Renommer({ c, fermer }: { c: Compte; fermer: () => void }) {
  const t = useTranslations("Gestion");
  const { decisions } = useGestion();
  const id = useId();
  const [nom, setNom] = useState(() => nomNeutre(langueDe(c), Math.random()));
  const [vide, setVide] = useState(false);

  return (
    <Feuille
      titre={t("renommer.titre")}
      aide={t("renommer.aide", { nom: c.pseudo })}
      fermer={fermer}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const propre = nom.trim();
          if (!propre || propre === c.pseudo) return setVide(true);
          clore(e);
          decisions.decider({
            id: `${c.id}:renommer`,
            texte: t("faits.renomme"),
            envoyer: geste({ action: "renommer", compte: c.id, nom: propre }),
          });
        }}
      >
        <div className={styles.champ}>
          <label htmlFor={id}>{t("renommer.champ")}</label>
          <input
            id={id}
            maxLength={40}
            autoComplete="off"
            value={nom}
            aria-invalid={vide}
            aria-describedby={vide ? `${id}e` : undefined}
            onChange={(e) => {
              setNom(e.target.value);
              setVide(false);
            }}
          />
          {vide ? (
            <p id={`${id}e`} className={styles.erreur} role="alert">
              {t("renommer.vide")}
            </p>
          ) : null}
        </div>
        <div className={r.boutons}>
          <button type="button" className={r.contour} onClick={clore}>
            {t("agir.fermer")}
          </button>
          <button type="submit" className={r.plein}>
            {t("renommer.envoyer")}
          </button>
        </div>
      </form>
    </Feuille>
  );
}

export function Suspendre({ id }: { id: string }) {
  const lecture = useLecture<Compte>(`vue=compte&id=${id}`);
  return <Attendre lecture={lecture}>{(c) => <Formulaire c={c} />}</Attendre>;
}

function Formulaire({ c }: { c: Compte }) {
  const t = useTranslations("Gestion.suspendre");
  const tg = useTranslations("Gestion");
  const { aller, decisions, langue } = useGestion();
  const [motif, setMotif] = useState<MotifSuspension>("publicite");
  const [duree, setDuree] = useState<Duree>(30);
  const [retirer, setRetirer] = useState(true);
  const [depuis] = useState(() => new Date());
  const lettre = lettreSuspension({
    langue: langueDe(c),
    nom: c.pseudo,
    motif,
    fin: finDe(duree, depuis),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        decisions.decider({
          id: `${c.id}:suspendre`,
          texte: tg("faits.suspendu", { nom: c.pseudo }),
          envoyer: geste({
            action: "suspendre",
            compte: c.id,
            motif,
            jours: duree,
            retirer: retirer && c.en_attente > 0,
          }),
        });
        aller("compte", c.id);
      }}
    >
      <Titre>{t("titre", { nom: c.pseudo })}</Titre>
      <fieldset className={r.points}>
        <legend className={r.rubrique}>{t("pourquoi")}</legend>
        {MOTIFS_SUSPENSION.map((m) => (
          <label key={m}>
            <input type="radio" name="motif" checked={motif === m} onChange={() => setMotif(m)} />
            <span>{t(`motifs.${m}`)}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className={g.segments}>
        <legend className={r.rubrique}>{t("duree")}</legend>
        <div>
          {DUREES.map((d) => (
            <label key={d ?? 0}>
              <input type="radio" name="duree" checked={duree === d} onChange={() => setDuree(d)} />
              <span>{t(`durees.${d ?? 0}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {c.en_attente > 0 ? (
        <label className={styles.case}>
          <input type="checkbox" checked={retirer} onChange={(e) => setRetirer(e.target.checked)} />
          <span>{t("retirer", { n: c.en_attente })}</span>
        </label>
      ) : null}
      <h3 className={r.rubrique}>
        {t("message")} <span>{t("canal")}</span>
      </h3>
      <div className={g.lettre} lang={langueDe(c)}>
        {lettre.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      {langueDe(c) === langue ? null : <p className={styles.aide}>{t("langue")}</p>}
      <div className={r.boutons}>
        <button type="submit" className={r.plein}>
          {t(`boutons.${duree ?? 0}`)}
        </button>
      </div>
    </form>
  );
}

export function Ecrits({ id }: { id: string }) {
  const t = useTranslations("Gestion.ecrits");
  const { langue, decisions } = useGestion();
  const { jour } = useDates();
  const compte = useLecture<Compte>(`vue=compte&id=${id}`);
  const lecture = useLecture<Ecrit[]>(`vue=ecrits&id=${id}`);
  const [agir, setAgir] = useState<Ecrit | null>(null);
  const nom = compte.e === "pret" ? compte.lu.pseudo : "…";

  return (
    <>
      <Titre>{t("titre", { nom })}</Titre>
      <Attendre lecture={lecture}>
        {(ecrits) =>
          ecrits.length === 0 ? (
            <p className={styles.sous}>{t("vide")}</p>
          ) : (
            <ul className={r.lignes}>
              {ecrits.map((e) => (
                <li key={`${e.genre}:${e.id}`} className={r.rangee}>
                  <span>
                    <strong>{e.titre}</strong>
                    <small className={r.meta}>
                      {[
                        jour(e.le),
                        t(`genres.${e.genre}`, { numero: e.numero ?? 0 }),
                        t.has(`statuts.${e.statut}`) ? t(`statuts.${e.statut}`) : e.statut,
                      ].join(" · ")}
                    </small>
                    {e.texte ? <span className={g.message}>{e.texte}</span> : null}
                  </span>
                  {e.genre === "version" &&
                  e.statut !== "masquee" &&
                  e.region &&
                  e.slug &&
                  !decisions.caches.has(`masquer:${e.id}`) ? (
                    <button
                      type="button"
                      className={r.contour}
                      aria-label={`${t("agir")}, ${e.titre}, ${t("genres.version", { numero: e.numero ?? 0 })}`}
                      onClick={() => setAgir(e)}
                    >
                      {t("agir")}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        }
      </Attendre>
      {agir?.region && agir.slug ? (
        <Agir
          langue={langue}
          fiche={{ region: agir.region, slug: agir.slug }}
          version={agir.id}
          decider={decisions.decider}
          fermer={() => setAgir(null)}
        />
      ) : null}
    </>
  );
}
