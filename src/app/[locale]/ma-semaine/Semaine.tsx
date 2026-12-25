"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Dessin } from "@/components/Navigation/Dessin";
import { Plat } from "@/components/Plat/Plat";
import {
  ecouter,
  lireCarnet,
  modifier,
  poser,
  valeur,
  vivants,
  type Carnet,
  type RecetteCourses,
  type Semaine as SemaineGardee,
} from "@/lib/appareil/carnet";
import { estEvite } from "@/lib/appareil/eviter";
import { marquerSemaine } from "@/lib/appareil/prevue";
import { choisirPersonnes, lirePersonnes } from "@/lib/appareil/table";
import {
  aCuisiner,
  changerSoir,
  enDouble,
  ideesPour,
  jourDeLaSemaine,
  restesPour,
  SEMAINE_LIBRE,
  tirerSemaine,
  type PlatDuSoir,
  type Soir,
  type Soirs,
} from "@/lib/domain/semaine";
import styles from "./semaine.module.css";

type PlatAffiche = PlatDuSoir & {
  slug: string;
  titre: string;
  /** La langue de la recette, si ce n'est pas celle de la page. */
  langue?: string;
  /** « 40 min », « 1 h 05 + repos ». */
  duree: string;
  href: string;
  /** Allergènes et régimes qu'il ne respecte pas : « gluten vegan ». */
  pasPour: string;
};

const NOMS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] as const;
const CLE = "moi";
/** Sans « ma table » : la plupart des recettes sont écrites pour quatre. */
const PERSONNES = 4;

/** Une feuille ouverte : le soir à changer, et les plats proposés. */
type Feuille = { jour: number; idees: PlatAffiche[]; vues: string[] };

/**
 * Sept nappes, une par soir (planche « Surprendre, sauver, prévoir ») : on en touche une pour changer
 * de plat, finir les restes ou ne pas cuisiner. Tout est rangé dans le carnet, sur l'appareil.
 */
export function Semaine({
  plats,
  maTable,
  mesCourses,
  ingredients,
}: {
  plats: PlatAffiche[];
  maTable: string;
  mesCourses: string;
  /** Adresse des ingrédients de tous les plats. */
  ingredients: string;
}) {
  const t = useTranslations("Semaine");
  const router = useRouter();
  /** `undefined` : pas encore lue. `null` : jamais faite. */
  const [semaine, setSemaine] = useState<SemaineGardee | null>();
  const [personnes, setPersonnes] = useState(PERSONNES);
  const [aujourdhui, setAujourdhui] = useState(-1);
  const [feuille, setFeuille] = useState<Feuille | null>(null);
  const [message, setMessage] = useState<{ texte: string; avant?: SemaineGardee } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const dialogue = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let actif = true;
    const montrer = (c: Carnet) => {
      if (!actif) return;
      const lue = valeur(c, "semaine", CLE);
      setSemaine(lue);
      marquerSemaine(lue !== null);
    };
    void Promise.all([lireCarnet(), lirePersonnes()]).then(([c, n]) => {
      montrer(c);
      if (!actif) return;
      setPersonnes(n ?? PERSONNES);
      setAujourdhui(jourDeLaSemaine(new Date()));
    });
    const arreter = ecouter(montrer);
    return () => {
      actif = false;
      arreter();
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const minuterie = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(minuterie);
  }, [message]);

  const soirs: Soirs = semaine?.soirs ?? SEMAINE_LIBRE;
  const trouver = (soir: Soir) => plats.find((p) => p.id === soir?.fiche);
  const permis = () => plats.filter((p) => !estEvite(p.pasPour));

  function garder(suivante: SemaineGardee) {
    setSemaine(suivante);
    void modifier((c, m) => poser(c, "semaine", CLE, suivante, m));
  }

  function remplir() {
    const tires = [...tirerSemaine(permis())];
    if (semaine?.soirs.some(Boolean)) setMessage({ texte: t("changee"), avant: semaine });
    else if (!tires.some(Boolean)) setMessage({ texte: t("rienPourTable") });
    garder({ soirs: tires, courses: semaine?.courses ?? [] });
  }

  function ouvrir(jour: number, vues: string[] = []) {
    const idees = ideesPour(permis(), soirs, jour, vues);
    setFeuille({ jour, idees, vues: [...vues, ...idees.map((p) => p.id)] });
    if (!dialogue.current?.open) dialogue.current?.showModal();
  }

  function choisir(soir: Soir) {
    if (feuille)
      garder({
        soirs: [...changerSoir(plats, soirs, feuille.jour, soir)],
        courses: semaine?.courses ?? [],
      });
    dialogue.current?.close();
  }

  /** Range les ingrédients dans la liste du carnet, à la place de ceux de la semaine d'avant. */
  async function auxCourses() {
    setEnCours(true);
    const recettes = await fetch(ingredients)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, RecetteCourses>>) : null))
      .catch(() => null);
    setEnCours(false);
    if (!recettes) return setMessage({ texte: t("coursesEchec") });
    const menu = aCuisiner(soirs, personnes).filter(({ fiche }) => recettes[fiche]);
    const avant = semaine?.courses ?? [];
    await modifier((carnet, m) => {
      let c = carnet;
      const retirees = avant.filter((id) => !menu.some((x) => x.fiche === id));
      for (const id of retirees) c = poser(c, "courses", id, null, m);
      // Une tout autre semaine : ce qui était coché a été mangé, il faut le racheter.
      if (avant.length && retirees.length === avant.length)
        for (const [cle] of vivants(c, "coche")) c = poser(c, "coche", cle, null, m);
      for (const { fiche, personnes: n } of menu)
        c = poser(c, "courses", fiche, { ...recettes[fiche]!, personnes: n }, m);
      return poser(c, "semaine", CLE, { soirs: [...soirs], courses: menu.map((x) => x.fiche) }, m);
    });
    router.push(mesCourses);
  }

  const sous = (soir: Soir, plat: PlatAffiche) =>
    soir?.reste
      ? t("restes")
      : enDouble(soirs, soir)
        ? t("deuxSoirs", { duree: plat.duree })
        : plat.duree;

  const nomDe = (jour: number) => t(`jours.${NOMS[jour]!}`);
  const ici = feuille && soirs[feuille.jour];
  const platIci = ici && trouver(ici);
  const restes = feuille
    ? restesPour(plats, soirs, feuille.jour).filter((r) => r.fiche !== ici?.fiche)
    : [];

  return (
    <>
      <div className={styles.tete}>
        <h1>{t("titre")}</h1>
        <Link href={maTable} prefetch={false}>
          {t("pour", { n: personnes })}
        </Link>
      </div>

      {/* Avant la lecture, la page porte les deux : `data-semaine` choisit laquelle se voit. */}
      {!semaine && (
        <div className={styles.vide} data-attente={semaine === undefined || undefined}>
          <Plat petit premier slug="taboule" />
          <h2>{t("vide")}</h2>
          <p>{t("videTexte")}</p>
          <button type="button" data-plein disabled={semaine === undefined} onClick={remplir}>
            {t("remplir")}
          </button>
          <button
            type="button"
            disabled={semaine === undefined}
            onClick={() => garder({ soirs: [...SEMAINE_LIBRE], courses: [] })}
          >
            {t("choisir")}
          </button>
        </div>
      )}
      {semaine !== null && (
        <div data-attente={semaine === undefined || undefined} className={styles.semaine}>
          <ol className={styles.jours}>
            {NOMS.map((nom, jour) => {
              const soir = soirs[jour]!;
              const plat = trouver(soir);
              return (
                <li key={nom}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    disabled={!semaine}
                    data-nappe={plat?.region}
                    data-reste={soir?.reste}
                    onClick={() => ouvrir(jour)}
                  >
                    <small>
                      {nomDe(jour)}
                      {jour === aujourdhui && ` · ${t("ceSoir")}`}
                    </small>
                    {plat ? (
                      <>
                        <b lang={plat.langue}>{plat.titre}</b>
                        <span data-pas-pour={plat.pasPour}>
                          <span className={styles.duree}>{sous(soir, plat)}</span>
                          <span className={styles.evite}>{t("pasPourTable")}</span>
                        </span>
                        <Plat petit slug={plat.slug} />
                      </>
                    ) : (
                      semaine && (
                        <>
                          <b>{t("libre")}</b>
                          <span>{t("libreTexte")}</span>
                        </>
                      )
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className={styles.faire}>
            <button
              type="button"
              data-plein
              disabled={enCours || !aCuisiner(soirs, 1).length}
              onClick={() => void auxCourses()}
            >
              {t("courses")}
            </button>
            <button type="button" disabled={!semaine} onClick={remplir}>
              {semaine?.soirs.some(Boolean) === false ? t("remplir") : t("autre")}
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={dialogue}
        className={styles.feuille}
        aria-labelledby="soir"
        onClose={() => setFeuille(null)}
        onClick={(e) => e.target === dialogue.current && dialogue.current?.close()}
      >
        {feuille && (
          <>
            <h2 id="soir">{nomDe(feuille.jour)}</h2>
            <button
              type="button"
              className={styles.fermer}
              aria-label={t("fermer")}
              onClick={() => dialogue.current?.close()}
            >
              ×
            </button>
            {platIci && (
              <Link
                href={platIci.href}
                prefetch={false}
                className={styles.rang}
                // En double : la recette s'ouvre avec les doses des deux soirs.
                onClick={() => enDouble(soirs, ici) && choisirPersonnes(platIci.id, personnes * 2)}
              >
                <Plat petit slug={platIci.slug} />
                <span>
                  <b lang={platIci.langue}>{platIci.titre}</b>
                  <small>{t("voir")}</small>
                </span>
                <Dessin taille={20}>
                  <path d="M9 5l7 7-7 7" />
                </Dessin>
              </Link>
            )}
            <div className={styles.idees}>
              <h3>{platIci ? t("plutot") : t("idees")}</h3>
              {feuille.idees.length === 3 && (
                <button type="button" onClick={() => ouvrir(feuille.jour, feuille.vues)}>
                  {t("dAutres")}
                </button>
              )}
            </div>
            <div aria-live="polite">
              {feuille.idees.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.rang}
                  onClick={() => choisir({ fiche: p.id })}
                >
                  <Plat petit slug={p.slug} />
                  <b lang={p.langue}>{p.titre}</b>
                  <em>{p.duree}</em>
                </button>
              ))}
              {!feuille.idees.length && <p>{t("rienPourTable")}</p>}
            </div>
            {restes.map((r) => {
              const p = trouver({ fiche: r.fiche })!;
              return (
                <button
                  key={r.fiche}
                  type="button"
                  className={styles.rang}
                  onClick={() => choisir({ fiche: r.fiche, reste: true })}
                >
                  <Plat petit slug={p.slug} />
                  <span>
                    <b>{t(`restesDe.${NOMS[r.jour]!}`)}</b>
                    <small>{t("seGarde", { plat: p.titre, n: p.garde })}</small>
                  </span>
                </button>
              );
            })}
            {ici && (
              <button type="button" className={styles.sans} onClick={() => choisir(null)}>
                {t("sansCuisine")}
              </button>
            )}
          </>
        )}
      </dialog>

      <div className={styles.toast} role="status">
        {message && (
          <p>
            <span>{message.texte}</span>
            {message.avant && (
              <button
                type="button"
                onClick={() => {
                  garder(message.avant!);
                  setMessage(null);
                }}
              >
                {t("annuler")}
              </button>
            )}
          </p>
        )}
      </div>
    </>
  );
}
