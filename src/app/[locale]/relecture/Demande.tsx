"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { Changements, DeuxTextes, useLibelle } from "./Difference";
import { adresseGestion, Agir } from "./Agir";
import { DemandeDePlat } from "./DemandeDePlat";
import { Recours } from "./Recours";
import { Raisons, type Raison } from "./Raisons";
import type {
  Contestation,
  DemandeDeRecette,
  Proposition,
  RecoursMesure,
  Signalement,
} from "./types";
import type { Decision } from "./useDecisions";
import { useEnvoi } from "./useEnvoi";

/**
 * Une demande de la boîte « À faire » : une phrase, la différence, deux boutons. Les boutons portent
 * `data-action` (« oui », « non ») pour les touches A et R du clavier.
 */

export type Ligne =
  | { genre: "proposition"; id: string; p: Proposition }
  | { genre: "signalement"; id: string; s: Signalement }
  | { genre: "plat"; id: string; d: DemandeDeRecette }
  | { genre: "mesure"; id: string; m: RecoursMesure };

export const contestationDe = (l: Ligne): Contestation | undefined =>
  l.genre === "signalement"
    ? l.s.contestation
    : l.genre === "proposition"
      ? l.p.contestation
      : undefined;

const REFUS = ["erreur", "source", "sante", "copie", "spam"] as const;
const CLASSER = ["juste", "deja", "flou", "spam"] as const;
const CLASSER_ILLICITE = ["licite", "retire", "flou", "spam"] as const;
const TRAITER_ILLICITE = ["retire", "modifie"] as const;

/** La phrase d'une ligne : qui demande quoi, sur quelle fiche. */
export function usePhrase() {
  const t = useTranslations("Relecture");
  const tg = useTranslations("Gestion.recours");
  return (l: Ligne): string => {
    if (l.genre === "plat") return t("plat.phrase", { nom: l.d.nom });
    if (l.genre === "mesure")
      return tg(l.m.genre, { nom: l.m.pseudo, titre: l.m.titre ?? "", numero: l.m.numero ?? 0 });
    if (l.genre === "signalement") {
      const { s } = l;
      const quoi = t(`${s.genre === "illegal" ? "illicites" : "erreurs"}.${s.type}`);
      if (s.mot)
        return t(s.contestation ? "contesteMot" : "signaleMot", { quoi, titre: s.mot.nom });
      if (s.contestation)
        return s.titre
          ? t("contesteSignalement", { quoi, titre: s.titre })
          : t("contestePage", { quoi });
      return s.titre ? t("signale", { quoi, titre: s.titre }) : t("signalePage", { quoi });
    }
    const { p } = l;
    if (p.contestation) return t("conteste", { auteur: p.auteur, titre: p.titre });
    const [c] = p.changements;
    const quoi =
      !c || p.changements.length > 1
        ? t("quoi.plusieurs", { n: p.changements.length })
        : c.genre === "info"
          ? t(`quoi.${c.cle.replace(":", "_")}`)
          : t(
              `quoi.${c.genre}_${c.avant === undefined ? "ajout" : c.apres === undefined ? "retrait" : "autre"}`,
            );
    return p.a_moi
      ? t("vousProposez", { quoi, titre: p.titre })
      : t("propose", { auteur: p.auteur, quoi, titre: p.titre });
  };
}

/** « il y a 2 heures · Étape 1.3 · nouveau compte » */
export function useReperes(maintenant: Date) {
  const t = useTranslations("Relecture");
  const tp = useTranslations("Participation");
  const tg = useTranslations("Gestion");
  const tm = useTranslations("Motifs");
  const libelle = useLibelle();
  const format = useFormatter();
  const age = (quand: string) => format.relativeTime(new Date(quand), maintenant);
  const ou = (cible: string): string => {
    const [genre = "", a = "", b = ""] = cible.split(":");
    if (genre === "etape") return tp("cibles.etape", { temps: a, etape: b });
    if (genre === "ingredient") return tp("cibles.ingredient", { nom: a.replace(/-/g, " ") });
    if (genre === "mot") return t("lexique");
    const connus = ["entete", "temps", "sources", "photo", "page", "autre"];
    return connus.includes(genre) ? tp(`cibles.${genre}`) : cible;
  };
  const refuse = (c: Contestation): string => {
    const quand = format.dateTime(new Date(c.decide_le), { day: "numeric", month: "short" });
    // Le motif choisi d'un geste commence par sa raison : « Pas de source. Pouvez-vous… »
    const motif = c.premier_motif?.split(/[.!?…](?:\s|$)/)[0]?.slice(0, 80);
    return motif
      ? t("refuseLe", { quand, motif: motif.charAt(0).toLowerCase() + motif.slice(1) })
      : t("refuseLeSeul", { quand });
  };
  const reperes = (l: Ligne): string => {
    const contestation = contestationDe(l);
    if (contestation) return [age(contestation.conteste_le), refuse(contestation)].join(" · ");
    if (l.genre === "mesure") {
      const { fin, genre, motif } = l.m;
      const jusque = fin
        ? tg("fin.jusque", {
            date: format.dateTime(new Date(fin), { day: "numeric", month: "long" }),
          })
        : tg("fin.sans");
      return [
        age(l.m.conteste_le),
        genre === "suspension" ? jusque : "",
        motif && tm.has(motif) ? tm(motif) : "",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    if (l.genre === "plat") {
      const { cree_le, pays, voix } = l.d;
      return [age(cree_le), t("plat.personnes", { n: voix }), pays ?? t("plat.sansPays")].join(
        " · ",
      );
    }
    return (
      l.genre === "signalement"
        ? [age(l.s.cree_le), ou(l.s.cible), l.s.statut === "in_progress" ? t("priseEnCharge") : ""]
        : [
            age(l.p.cree_le),
            l.p.changements.length === 1 && l.p.changements[0] ? libelle(l.p.changements[0]) : "",
            l.p.categories.includes("nouveau_compte") ? t("nouveauCompte") : "",
          ]
    )
      .filter(Boolean)
      .join(" · ");
  };
  return { age, reperes };
}

interface Props {
  langue: "fr" | "en";
  ligne: Ligne;
  admin: boolean;
  maintenant: Date;
  /** La fiche publique, et l'éditeur : `null` pour une page qui n'est pas une fiche. */
  liens: { fiche: string | null; editeur: string | null };
  touches: boolean;
  decider: (d: Decision) => void;
  prendreEnCharge: (s: Signalement) => void;
}

type Feuille = "refuser" | "question" | "classer" | "traiter" | "agir" | null;

export function Demande({
  langue,
  ligne,
  admin,
  maintenant,
  liens,
  touches,
  decider,
  prendreEnCharge,
}: Props) {
  const t = useTranslations("Relecture");
  const { reperes } = useReperes(maintenant);
  const { essai, envoyer } = useEnvoi();
  const [feuille, setFeuille] = useState<Feuille>(null);
  const lettre = (l: string) => (touches ? <kbd aria-hidden="true">{l}</kbd> : null);
  const raccourci = (l: string) => (touches ? l : undefined);
  const lienFiche = liens.fiche ? (
    <a className={r.lien} href={liens.fiche} target="_blank" rel="noopener">
      {t("voirFiche")}
      <span className={styles.cache}> {t("nouvelOnglet")}</span>
    </a>
  ) : null;

  const meta = <p className={r.meta}>{reperes(ligne)}</p>;
  const contestation = contestationDe(ligne);
  const reponseDeLaPersonne = contestation ? (
    <p className={r.motif}>
      <small>{t("saContestation")}</small>
      {t("citation", { texte: contestation.texte })}
    </p>
  ) : null;

  if (ligne.genre === "signalement") {
    const { s } = ligne;
    const illicite = s.genre === "illegal";
    const traiter = (statut: "fixed" | "refused", reponse: string, texte: string) =>
      decider({
        id: s.id,
        texte,
        envoyer: (survit) =>
          envoyer("/api/relecture/signalement", { id: s.id, statut, reponse }, survit),
      });
    const raisons = (groupe: string, cles: readonly string[]): Raison[] =>
      cles.map((cle) => ({
        cle,
        titre: t(`${groupe}.${cle}`),
        texte: t(`${groupe}Textes.${cle}`),
      }));
    const corrige = () =>
      illicite
        ? setFeuille("traiter")
        : traiter(
            "fixed",
            t(s.mot ? "corrigeReponseMot" : "corrigeReponse"),
            t(essai ? "essai.corrige" : "corrige"),
          );
    // D'abord l'éditeur ; au retour, le même bouton dit que c'est fait.
    const aCorriger = liens.editeur && s.statut === "received";
    // Un mot se corrige dans le dépôt : le bouton prend le signalement en charge.
    const motACorriger = s.mot !== undefined && s.statut === "received";
    // Un contenu illicite : l'administrateur agit ici, sans passer par l'éditeur.
    const fiche = s.region && s.slug ? { region: s.region, slug: s.slug } : null;
    const peutAgir = admin && fiche !== null;
    return (
      <>
        {meta}
        {s.ecrit && s.juste ? (
          <DeuxTextes avant={s.ecrit} apres={s.juste} noms={[t("ecrit"), t("juste")]} />
        ) : s.ecrit || s.juste ? (
          <DeuxTextes avant={s.ecrit ?? ""} apres={s.juste ?? ""} noms={[t("ecrit"), t("juste")]} />
        ) : null}
        {s.explication ? (
          <p className={r.motif}>{t("citation", { texte: s.explication })}</p>
        ) : null}
        {s.comment.length > 0 ? (
          <p className={r.motif}>{s.comment.map((c) => t(`comments.${c}`)).join(" ")}</p>
        ) : null}
        {s.nom && s.email ? (
          <p className={r.motif}>
            {s.nom}, <a href={`mailto:${s.email}`}>{s.email}</a>
            <small>{t("nomEmailAide")}</small>
          </p>
        ) : null}
        {reponseDeLaPersonne}
        {s.bandeau ? <p className={r.motif}>{t("bandeau")}</p> : null}
        {s.mot && s.type === "allergene" ? (
          <p className={r.motif}>
            {t.rich("motAllergenes", { n: s.mot.recettes, b: (x) => <strong>{x}</strong> })}
          </p>
        ) : null}
        <div className={r.boutons}>
          <button
            type="button"
            className={r.contour}
            data-action="non"
            aria-keyshortcuts={raccourci("R")}
            onClick={() => setFeuille("classer")}
          >
            {contestation ? t("maintenir") : t("classer")}
            {lettre("R")}
          </button>
          {peutAgir && illicite ? (
            <button
              type="button"
              className={r.plein}
              data-action="oui"
              aria-keyshortcuts={raccourci("A")}
              onClick={() => setFeuille("agir")}
            >
              {t("agir")}
              {lettre("A")}
            </button>
          ) : motACorriger ? (
            <button
              type="button"
              className={r.plein}
              data-action="oui"
              aria-keyshortcuts={raccourci("A")}
              onClick={() => prendreEnCharge(s)}
            >
              {t("aCorrigerMot")}
              {lettre("A")}
            </button>
          ) : aCorriger ? (
            <a
              className={r.plein}
              href={liens.editeur!}
              target="_blank"
              rel="noopener"
              data-action="oui"
              aria-keyshortcuts={raccourci("A")}
              onClick={() => prendreEnCharge(s)}
            >
              {t("corrigerFiche")}
              <span className={styles.cache}> {t("nouvelOnglet")}</span>
              {lettre("A")}
            </a>
          ) : (
            <button
              type="button"
              className={r.plein}
              data-action="oui"
              aria-keyshortcuts={raccourci("A")}
              onClick={corrige}
            >
              {t("cEstCorrige")}
              {lettre("A")}
            </button>
          )}
        </div>
        <div className={r.liens}>
          {!aCorriger && liens.editeur ? (
            <a className={r.lien} href={liens.editeur} target="_blank" rel="noopener">
              {t("rouvrirEditeur")}
              <span className={styles.cache}> {t("nouvelOnglet")}</span>
            </a>
          ) : null}
          {/* « Agir » a pris la place du bouton : réglé autrement, le signalement se ferme ici. */}
          {peutAgir && illicite ? (
            <button type="button" className={r.lien} onClick={corrige}>
              {t("cEstCorrige")}
            </button>
          ) : peutAgir ? (
            <button type="button" className={r.lien} onClick={() => setFeuille("agir")}>
              {t("agir")}
            </button>
          ) : null}
          {s.mot ? (
            <a className={r.lien} href={s.mot.adresse} target="_blank" rel="noopener">
              {t("voirMot")}
              <span className={styles.cache}> {t("nouvelOnglet")}</span>
            </a>
          ) : null}
          {lienFiche}
        </div>
        {feuille === "agir" && fiche ? (
          <Agir
            langue={langue}
            fiche={fiche}
            signalement={s.id}
            decider={decider}
            fermer={() => setFeuille(null)}
          />
        ) : null}
        {feuille === "classer" ? (
          <Raisons
            titre={contestation ? t("maintenirParce") : t("classerParce")}
            aide={contestation ? t("aideFin") : t(essai ? "essai.aideClasser" : "aideClasser")}
            raisons={
              illicite ? raisons("classements", CLASSER_ILLICITE) : raisons("classements", CLASSER)
            }
            fermer={() => setFeuille(null)}
            choisir={(m, x) => {
              setFeuille(null);
              traiter("refused", m, t("classe", { raison: (x?.titre ?? "").toLowerCase() }));
            }}
          />
        ) : feuille === "traiter" ? (
          <Raisons
            titre={t("traiterParce")}
            aide={t("aidePersonne")}
            raisons={raisons("traitements", TRAITER_ILLICITE)}
            fermer={() => setFeuille(null)}
            choisir={(m) => {
              setFeuille(null);
              traiter("fixed", m, t("traite"));
            }}
          />
        ) : null}
      </>
    );
  }

  if (ligne.genre === "plat")
    return (
      <>
        {meta}
        <DemandeDePlat d={ligne.d} touches={touches} decider={decider} />
      </>
    );

  if (ligne.genre === "mesure")
    return (
      <>
        {meta}
        <Recours langue={langue} m={ligne.m} touches={touches} decider={decider} />
      </>
    );

  const { p } = ligne;
  const envoi = (decision: string, texte: string, motif?: string) =>
    decider({
      id: p.id,
      texte,
      envoyer: (survit) =>
        envoyer(
          "/api/relecture/proposition",
          { id: p.id, decision, ...(motif ? { motif } : {}) },
          survit,
        ),
    });
  return (
    <>
      {meta}
      {p.changements.length === 1 ? (
        <div className={r.unSeul}>
          <Changements langue={langue} liste={p.changements} />
        </div>
      ) : (
        <Changements langue={langue} liste={p.changements} />
      )}
      {p.alertes.map((a) => (
        <p key={a.code + a.detail} className={r.alerte}>
          {t(`alertes.${a.code}`, { detail: a.detail })}
        </p>
      ))}
      <p className={r.motif}>{t("citation", { texte: p.motif })}</p>
      {reponseDeLaPersonne}
      {p.a_moi ? <p className={r.motif}>{t("aMoi")}</p> : null}
      {p.a_jour ? null : <p className={r.alerte}>{t("pasAJour")}</p>}
      <div className={r.boutons}>
        <button
          type="button"
          className={r.contour}
          data-action="non"
          aria-keyshortcuts={raccourci("R")}
          onClick={() => (p.a_moi ? envoi("withdrawn", t("retiree")) : setFeuille("refuser"))}
        >
          {p.a_moi ? t("retirer") : contestation ? t("maintenir") : t("refuser")}
          {lettre("R")}
        </button>
        {p.a_jour ? (
          <button
            type="button"
            className={r.plein}
            data-action="oui"
            aria-keyshortcuts={raccourci("A")}
            onClick={() =>
              envoi(
                "validated",
                p.a_moi
                  ? t(essai ? "essai.accepteeAMoi" : "accepteeAMoi")
                  : t(essai ? "essai.acceptee" : "acceptee", { auteur: p.auteur }),
              )
            }
          >
            {t("accepter")}
            {lettre("A")}
          </button>
        ) : p.a_moi ? null : (
          <button
            type="button"
            className={r.plein}
            data-action="oui"
            aria-keyshortcuts={raccourci("A")}
            onClick={() =>
              envoi("asked", t(essai ? "essai.demandee" : "demandee"), t("reprendreMessage"))
            }
          >
            {t("reprendre", { auteur: p.auteur })}
            {lettre("A")}
          </button>
        )}
      </div>
      <div className={r.liens}>
        {p.a_moi ? null : (
          <button type="button" className={r.lien} onClick={() => setFeuille("question")}>
            {t("question", { auteur: p.auteur })}
          </button>
        )}
        {admin && !p.a_moi ? (
          <a className={r.lien} href={adresseGestion(langue, { vue: "comptes", q: p.auteur })}>
            {t("voirCompte", { auteur: p.auteur })}
          </a>
        ) : null}
        {lienFiche}
      </div>
      {feuille === "refuser" ? (
        <Raisons
          titre={contestation ? t("maintenirParce") : t("refuserParce")}
          aide={
            contestation
              ? t("aideFin")
              : t(essai ? "essai.aideAuteur" : "aideAuteur", { auteur: p.auteur })
          }
          raisons={REFUS.map((cle) => ({
            cle,
            titre: t(`refus.${cle}`),
            texte: t(`refusTextes.${cle}`),
          }))}
          fermer={() => setFeuille(null)}
          choisir={(m, x) => {
            setFeuille(null);
            envoi("refused", t("refusee", { raison: (x?.titre ?? "").toLowerCase() }), m);
          }}
        />
      ) : feuille === "question" ? (
        <Raisons
          titre={t("questionTitre", { auteur: p.auteur })}
          aide={t("questionAide")}
          raisons={[]}
          fermer={() => setFeuille(null)}
          choisir={(m) => {
            setFeuille(null);
            envoi("asked", t(essai ? "essai.demandee" : "demandee"), m);
          }}
        />
      ) : null}
    </>
  );
}
