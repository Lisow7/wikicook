"use client";

import NextLink from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import {
  arreterSonnerie as couperSon,
  demanderNotifications,
  notifier,
  permissionNotifications,
  preparerSon,
  sonner,
  type PermissionNotifications,
} from "@/lib/appareil/alerte";
import {
  changerReglagesCuisine,
  garderRecetteEnCours,
  lireRecetteEnCours,
  lireReglagesCuisine,
  oublierRecetteEnCours,
} from "@/lib/appareil/cuisine";
import { Guet } from "@/components/Guet/Guet";
import { modifier, poser, valeur } from "@/lib/appareil/carnet";
import { useEcranAllume, useEnLigne } from "@/lib/appareil/ecran";
import { preparerHorsConnexion } from "@/lib/appareil/horsConnexion";
import {
  choisirPersonnes,
  choixPersonnes,
  lirePersonnes,
  PERSONNES_MAX,
  PERSONNES_MIN,
} from "@/lib/appareil/table";
import { arreterLecture, lireAVoixHaute, voixDisponible } from "@/lib/appareil/voix";
import type { Fiche } from "@/lib/contenu/schema";
import {
  choixMinuteurs,
  deroule,
  ecranValide,
  enListe,
  repere,
  type EtapeCuisine,
} from "@/lib/domain/cuisine";
import {
  couperGuet,
  doseAffichee,
  etapeEnTexte,
  segmenterEtape,
  type LangueFiche,
} from "@/lib/domain/doses";
import {
  ajouter,
  arreterSonnerie as arreterMinuteur,
  creerMinuteur,
  etat,
  MINUTE,
  MINUTEURS_MAX,
  prochaineFin,
  type Minuteur,
} from "@/lib/domain/minuteurs";
import { etapeParlee } from "@/lib/domain/parole";
import { avertirTemps, ecrireMinutes } from "@/lib/domain/portions";
import { FeuilleMinuteurs } from "./FeuilleMinuteurs";
import { PastilleMinuteur } from "./PastilleMinuteur";
import styles from "./ModeCuisine.module.css";

/** Ce dont le mode cuisine a besoin : rien de plus ne part vers le navigateur. */
export type RecetteCuisine = Pick<
  Fiche,
  "titre" | "portions" | "materiel" | "ingredients" | "temps" | "conservation"
> & {
  id: string;
  langue: LangueFiche;
  adresse: string;
  adresseFiche: string;
};

type InviteInstallation = Event & { prompt: () => Promise<void> };

/** L'heure courante, lue seulement dans les gestionnaires d'événements et les effets. */
const horloge = () => Date.now();

/** Un toucher, pas un défilement : moins de 12 px de déplacement et moins de 0,6 s. */
const GESTE_DISTANCE = 12;
const GESTE_DUREE = 600;
const INTERACTIF = "a, button, input, label, select, textarea, summary, dialog";

export function ModeCuisine({
  recette,
  secours,
  noter,
}: {
  recette: RecetteCuisine;
  secours?: ReactNode;
  noter?: ReactNode;
}) {
  const t = useTranslations("Cuisine");
  const etapes = useMemo(() => deroule(recette.temps), [recette.temps]);
  const total = etapes.length;
  const parId = useMemo(
    () => new Map(recette.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i] as const))),
    [recette.ingredients],
  );

  const [pret, setPret] = useState(false);
  const [ecran, setEcran] = useState(0);
  const [personnes, setPersonnes] = useState(recette.portions);
  const [coches, setCoches] = useState<string[]>([]);
  const [minuteurs, setMinuteurs] = useState<Minuteur[]>([]);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const [annonce, setAnnonce] = useState("");
  const [lecture, setLecture] = useState(false);
  const [voix, setVoix] = useState(false);
  const [lireEnArrivant, setLireEnArrivant] = useState(false);
  const [notif, setNotif] = useState<PermissionNotifications>("default");
  const [invite, setInvite] = useState<InviteInstallation | null>(null);
  const [plateforme, setPlateforme] = useState<"installee" | "iphone" | "autre">("installee");
  const [installationRefusee, setInstallationRefusee] = useState(false);
  const feuille = useRef<HTMLDialogElement>(null);
  const depart = useRef<{ x: number; y: number; t: number } | null>(null);
  const annonces = useRef(new Set<string>());
  const inscrite = useRef(false);

  const ecranAllume = useEcranAllume();
  const enLigne = useEnLigne();
  const facteur = personnes / recette.portions;
  const etape: EtapeCuisine | undefined =
    ecran >= 1 && ecran <= total ? etapes[ecran - 1] : undefined;

  const libelleMinuteur = useCallback(
    (m: Minuteur) =>
      m.etape === 0 ? t("minuteurLibre") : t("minuteurEtape", { n: m.etape, temps: m.libelle }),
    [t],
  );

  // Reprise : la recette en cours, la table, les réglages, tout est lu sur l'appareil.
  useEffect(() => {
    let actif = true;
    void (async () => {
      const [enCours, table, reglages] = await Promise.all([
        lireRecetteEnCours(),
        lirePersonnes(),
        lireReglagesCuisine(),
      ]);
      if (!actif) return;
      if (enCours?.fiche === recette.id) {
        setEcran(ecranValide(enCours.ecran, total));
        setCoches(enCours.coches);
        setMinuteurs(enCours.minuteurs);
      }
      // Le nombre réglé sur la fiche passe avant celui de la recette en cours et de la table.
      setPersonnes(
        (n) =>
          choixPersonnes(recette.id) ??
          (enCours?.fiche === recette.id ? enCours.personnes : table) ??
          n,
      );
      setLireEnArrivant(reglages.lireEnArrivant);
      setInstallationRefusee(reglages.installationRefusee);
      setNotif(permissionNotifications());
      setVoix(voixDisponible());
      const installee =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setPlateforme(
        installee ? "installee" : /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iphone" : "autre",
      );
      setMaintenant(Date.now());
      setPret(true);
    })();
    void preparerHorsConnexion([recette.adresse, recette.adresseFiche]);
    return () => {
      actif = false;
    };
  }, [recette.id, recette.adresse, recette.adresseFiche, total]);

  // Les boutons s'arrêtent aux bornes ; la fiche reprend ce nombre au retour.
  function changer(delta: number) {
    setPersonnes(personnes + delta);
    choisirPersonnes(recette.id, personnes + delta);
  }

  // Proposition d'installation : seulement en fin de recette (CA11.2).
  useEffect(() => {
    const garder = (e: Event) => {
      e.preventDefault();
      setInvite(e as InviteInstallation);
    };
    window.addEventListener("beforeinstallprompt", garder);
    return () => window.removeEventListener("beforeinstallprompt", garder);
  }, []);

  // Sauvegarde sur l'appareil à chaque changement (CA3.5). Finie et sans minuteur : oubliée.
  useEffect(() => {
    if (!pret) return;
    const maintenantSauvegarde = Date.now();
    const actifs = minuteurs.some((m) => etat(m, maintenantSauvegarde) !== "fini");
    if (ecran > total && !actifs) {
      void oublierRecetteEnCours();
      return;
    }
    void garderRecetteEnCours({
      fiche: recette.id,
      titre: recette.titre,
      adresse: recette.adresse,
      ecran,
      total,
      personnes,
      coches,
      minuteurs,
      majLe: maintenantSauvegarde,
    });
  }, [
    pret,
    ecran,
    personnes,
    coches,
    minuteurs,
    total,
    recette.id,
    recette.titre,
    recette.adresse,
  ]);

  // Recette finie : inscrite une fois dans « Déjà cuisiné » du carnet (planche J4, B3).
  useEffect(() => {
    if (!pret || ecran <= total || inscrite.current) return;
    inscrite.current = true;
    const [region = "", slug = ""] = recette.id.split("/");
    void modifier((c, maintenant) => {
      const avant = valeur(c, "cuisine", recette.id);
      // Trace « plus de recette en cours », pour que le compte ne la ressorte pas (CA7.4).
      const fini = { ...c, "encours:moi": { v: null, t: maintenant } };
      return poser(
        fini,
        "cuisine",
        recette.id,
        {
          titre: recette.titre,
          region,
          slug,
          fois: (avant?.fois ?? 0) + 1,
          derniere: maintenant,
          personnes,
        },
        maintenant,
      );
    });
  }, [pret, ecran, total, personnes, recette.id, recette.titre]);

  // L'heure avance : chaque seconde à l'écran, et pile à la prochaine fin (une seule attente,
  // que les navigateurs ralentissent moins qu'une boucle quand la page est en arrière-plan).
  const aDesMinuteurs = minuteurs.length > 0;
  useEffect(() => {
    if (!aDesMinuteurs) return;
    const tic = () => {
      setMaintenant(Date.now());
      // Autorisation donnée ou retirée dans le navigateur, sans passer par notre bouton.
      setNotif(permissionNotifications());
    };
    const id = setInterval(tic, 1000);
    document.addEventListener("visibilitychange", tic);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tic);
    };
  }, [aDesMinuteurs]);

  useEffect(() => {
    const fin = prochaineFin(minuteurs, Date.now());
    if (fin === null) return;
    const id = setTimeout(() => setMaintenant(Date.now()), fin - Date.now() + 30);
    return () => clearTimeout(id);
  }, [minuteurs]);

  // Sonnerie : son + vibration tant qu'un minuteur sonne ; notification si la page est cachée.
  const sonnent = minuteurs.filter((m) => etat(m, maintenant) === "sonne");
  const clesSonnent = sonnent.map((m) => `${m.id}@${m.fin}`).join(",");
  useEffect(() => {
    if (!clesSonnent) {
      couperSon();
      return;
    }
    sonner();
    for (const m of minuteurs) {
      const cle = `${m.id}@${m.fin}`;
      if (!clesSonnent.split(",").includes(cle) || annonces.current.has(cle)) continue;
      annonces.current.add(cle);
      const libelle = libelleMinuteur(m);
      setAnnonce(t("annonceSonne", { libelle }));
      if (document.visibilityState !== "visible") {
        void notifier(t("alerteTitre", { temps: libelle }), recette.titre, m.id, recette.adresse);
      }
    }
    // `minuteurs` change à chaque seconde ; la clé des minuteurs qui sonnent suffit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clesSonnent]);

  useEffect(
    () => () => {
      couperSon();
      arreterLecture();
    },
    [],
  );

  const segments = useCallback(
    (e: EtapeCuisine) => segmenterEtape(e.texte, parId, facteur, recette.langue),
    [parId, facteur, recette.langue],
  );

  const lire = useCallback(
    (e: EtapeCuisine) => {
      const texte = [etapeParlee(segments(e), parId, facteur, recette.langue), e.note]
        .filter(Boolean)
        .join(". ");
      setLecture(true);
      lireAVoixHaute(texte, recette.langue, () => setLecture(false));
    },
    [segments, parId, facteur, recette.langue],
  );

  // Changement d'écran : on coupe la voix, on annonce l'étape, on lit si demandé.
  const allerA = useCallback(
    (cible: number) => {
      const n = ecranValide(cible, total);
      arreterLecture();
      setLecture(false);
      setEcran(n);
      const e = n >= 1 && n <= total ? etapes[n - 1] : undefined;
      if (e) {
        setAnnonce(t("annonceEtape", { n: e.numero, total }));
        if (lireEnArrivant && voix) lire(e);
      }
      document.getElementById("zone-etape")?.scrollTo({ top: 0 });
    },
    [total, etapes, t, lireEnArrivant, voix, lire],
  );
  const aller = useCallback((delta: number) => allerA(ecran + delta), [allerA, ecran]);

  // Clavier : flèches gauche et droite, sauf dans un champ ou la feuille des minuteurs.
  useEffect(() => {
    if (!pret) return; // l'écran enregistré n'est pas encore relu
    const touche = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || feuille.current?.open) return;
      if ((e.target as Element | null)?.closest("input, textarea, select, [popover]")) return;
      if (e.key === "ArrowRight") aller(1);
      if (e.key === "ArrowLeft") aller(-1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [aller, pret]);

  // Mains sales : moitié droite = suivante, moitié gauche = précédente (décision de Lisow).
  function toucherDebut(e: PointerEvent<HTMLElement>) {
    depart.current =
      e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY, t: Date.now() };
  }

  function toucherFin(e: PointerEvent<HTMLElement>) {
    const d = depart.current;
    depart.current = null;
    if (!d || e.pointerType === "mouse") return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > GESTE_DISTANCE) return;
    if (Date.now() - d.t > GESTE_DUREE) return;
    if ((e.target as Element).closest(INTERACTIF)) return;
    if (window.getSelection()?.toString()) return;
    const zone = e.currentTarget.getBoundingClientRect();
    aller(e.clientX < zone.left + zone.width / 2 ? -1 : 1);
  }

  async function lancer(numero: number, libelle: string, minutes: number) {
    preparerSon();
    const debut = horloge();
    const m = creerMinuteur(debut.toString(36), numero, libelle, minutes * MINUTE, debut);
    setMaintenant(debut);
    setMinuteurs((ms) => [...ms.filter((x) => etat(x, debut) !== "fini"), m].slice(-MINUTEURS_MAX));
    setAnnonce(t("annonceLance", { libelle: libelleMinuteur(m), duree: ecrireMinutes(minutes) }));
    if (notif === "default") setNotif(await demanderNotifications());
  }

  function arreterSonneries() {
    setMinuteurs((ms) => ms.map((m) => (etat(m, Date.now()) === "sonne" ? arreterMinuteur(m) : m)));
  }

  function basculerCoche(cle: string) {
    setCoches((c) => (c.includes(cle) ? c.filter((x) => x !== cle) : [...c, cle]));
  }

  async function basculerLireEnArrivant() {
    const v = !lireEnArrivant;
    setLireEnArrivant(v);
    await changerReglagesCuisine({ lireEnArrivant: v });
  }

  async function installer() {
    if (!invite) return;
    await invite.prompt();
    setInvite(null);
  }

  async function refuserInstallation() {
    setInstallationRefusee(true);
    await changerReglagesCuisine({ installationRefusee: true });
  }

  const installation =
    plateforme === "installee"
      ? "cachee"
      : invite
        ? "invite"
        : plateforme === "iphone"
          ? "iphone"
          : "cachee";
  const fin = ecran > total;
  const progression = fin ? 100 : Math.round((Math.min(ecran, total) / total) * 100);
  const enCours = minuteurs.filter((m) => etat(m, maintenant) !== "fini");

  const aPeser = [...parId.keys()];

  /** Une ligne à cocher, avant de commencer (étape 0) ou dans une étape. */
  function aCocher(numero: number, id: string) {
    const ingredient = parId.get(id);
    if (!ingredient) return null;
    const cle = `${numero}:${id}`;
    const dose = doseAffichee(ingredient, facteur, recette.langue);
    const precision = [ingredient.detail, ingredient.facultatif && t("facultatif")]
      .filter(Boolean)
      .join(" · ");
    return (
      <label key={cle} className={styles.ingredient}>
        <input type="checkbox" checked={coches.includes(cle)} onChange={() => basculerCoche(cle)} />
        <span className={styles.nomIngredient} lang={recette.langue}>
          {dose.nom.charAt(0).toUpperCase() + dose.nom.slice(1)}
          {precision && <small>{precision}</small>}
        </span>
        <span className={styles.dose}>{dose.quantite}</span>
      </label>
    );
  }

  const morceaux = etape ? segments(etape) : [];
  const guet = couperGuet(morceaux); // à retirer du texte avant l'affichage

  return (
    <div className={styles.page} data-pret={pret || undefined}>
      <header className={styles.barre}>
        {fin ? (
          <button type="button" className={styles.lienBarre} onClick={() => aller(-1)}>
            ← {t("retourEtape", { n: total })}
          </button>
        ) : (
          // Pas de préchargement de la fiche : en cuisine, on ne télécharge que l'utile (budget JS).
          <NextLink href={recette.adresseFiche} prefetch={false} className={styles.lienBarre}>
            × {t("quitter")}
          </NextLink>
        )}
        <h1 className={styles.titreBarre}>
          {fin ? (
            t("termine", { titre: recette.titre })
          ) : etape ? (
            <>
              <span className={styles.lecteur}>{recette.titre} · </span>
              {t("progression", { n: ecran, total })}
            </>
          ) : (
            recette.titre
          )}
        </h1>
        <span className={styles.ecran}>{ecranAllume === "oui" && `● ${t("ecranAllume")}`}</span>
      </header>
      <div className={styles.progression} aria-hidden="true">
        <span style={{ width: `${progression}%` }} />
      </div>

      <p className={styles.lecteur} aria-live="polite">
        {annonce}
      </p>

      {!enLigne && (
        <p className={styles.bandeau} role="status">
          <span className={styles.mono}>{t("horsLigne")}</span>
          <span>{t("horsLigneTexte")}</span>
        </p>
      )}
      {/* Dès la première étape : à l'ouverture, ce message tardif pousserait toute la page. */}
      {ecranAllume === "non" && etape && (
        <p className={styles.aide} role="status">
          {t("ecranImpossible")}
        </p>
      )}

      {sonnent.map((m) => {
        const liee = m.etape > 0 ? etapes[m.etape - 1] : undefined;
        const indice = liee ? repere(etapeEnTexte(segments(liee))) : null;
        return (
          <div key={m.id} className={styles.alerte} role="alert">
            <p className={styles.mono}>
              {m.etape > 0 ? t("alerteSurTitre", { n: m.etape }) : t("alerteSurTitreLibre")}
            </p>
            <p className={styles.alerteTitre}>
              {t("alerteTitre", { temps: m.etape > 0 ? m.libelle : t("minuteurLibre") })}
            </p>
            {indice && <p className={styles.alerteTexte}>{t("verifier", { repere: indice })}</p>}
            <div className={styles.alerteActions}>
              <button type="button" className={styles.boutonPlein} onClick={arreterSonneries}>
                {t("arreter")}
              </button>
              <button
                type="button"
                className={styles.boutonContour}
                onClick={() =>
                  setMinuteurs((ms) =>
                    ms.map((x) => (x.id === m.id ? ajouter(x, MINUTE, Date.now()) : x)),
                  )
                }
              >
                {t("plusUneMinute")}
              </button>
              {m.etape > 0 && m.etape !== ecran && (
                <button
                  type="button"
                  className={styles.boutonContour}
                  onClick={() => {
                    arreterSonneries();
                    allerA(m.etape);
                  }}
                >
                  {t("voirEtape")}
                </button>
              )}
            </div>
          </div>
        );
      })}

      <main
        id="zone-etape"
        className={styles.zone}
        aria-label={t("zoneGestes")}
        onPointerDown={toucherDebut}
        onPointerUp={toucherFin}
        onPointerCancel={() => (depart.current = null)}
      >
        {enCours.length > 0 && (
          <section className={styles.minuteurs} aria-label={t("minuteurs")}>
            {enCours.map((m) => (
              <PastilleMinuteur
                key={m.id}
                libelle={libelleMinuteur(m)}
                minuteur={m}
                maintenant={maintenant}
                onClick={() => feuille.current?.showModal()}
              />
            ))}
          </section>
        )}

        {ecran === 0 && (
          <>
            <p className={styles.surTitre}>{t("avantDeCommencer")}</p>
            <h2 className={styles.grandTitre}>
              {t("pourCombienTitre", { titre: recette.titre, n: personnes })}
            </h2>
            <div className={styles.portions}>
              <span id="combien" className={styles.combien}>
                {t("combien")}
              </span>
              <div className={styles.compteur} role="group" aria-labelledby="combien">
                <button
                  type="button"
                  className={styles.pas}
                  aria-label={t("moins")}
                  disabled={personnes <= PERSONNES_MIN}
                  onClick={() => changer(-1)}
                >
                  −
                </button>
                <output className={styles.nombre} aria-live="polite">
                  <span aria-hidden="true">{personnes}</span>
                  <span className={styles.lecteur}>{t("pourPersonnes", { n: personnes })}</span>
                </output>
                <button
                  type="button"
                  className={styles.pas}
                  aria-label={t("plus")}
                  disabled={personnes >= PERSONNES_MAX}
                  onClick={() => changer(1)}
                >
                  +
                </button>
              </div>
            </div>
            <div aria-live="polite">
              {avertirTemps(facteur) && <p className={styles.avertir}>{t("avertirTemps")}</p>}
            </div>
            {recette.materiel.length > 0 && (
              <>
                <h3 className={styles.rubrique}>{t("materiel")}</h3>
                <p className={styles.conseil} lang={recette.langue}>
                  {enListe(recette.materiel)}
                </p>
              </>
            )}
            <fieldset className={styles.peser}>
              <legend className={styles.rubrique}>
                {t("peser")}{" "}
                <span aria-live="polite">
                  {t("peses", {
                    n: aPeser.filter((id) => coches.includes(`0:${id}`)).length,
                    total: aPeser.length,
                  })}
                </span>
              </legend>
              <div>{aPeser.map((id) => aCocher(0, id))}</div>
            </fieldset>
            <p className={styles.astuce}>
              <strong>{t("mainsSales")}</strong> {t("mainsSalesTexte")}
            </p>
          </>
        )}

        {etape && (
          <>
            <div className={styles.etape}>
              <p className={styles.surTitre}>
                {t("etape", { n: etape.numero, temps: etape.temps })}
                {etape.duree_min !== undefined && ` · ${ecrireMinutes(etape.duree_min)}`}
              </p>
              <p className={styles.texteEtape} lang={recette.langue}>
                {morceaux.map((s, k) =>
                  s.type === "dose" ? <strong key={k}>{s.valeur}</strong> : s.valeur,
                )}
              </p>
              {guet && (
                <p className={`${styles.texteEtape} ${styles.repere}`} lang={recette.langue}>
                  <Guet>{guet}</Guet>
                </p>
              )}
              {etape.note && (
                <p className={styles.note} lang={recette.langue}>
                  {etape.note}
                </p>
              )}
              {(() => {
                const aGouter = morceaux.flatMap((s) =>
                  s.type === "dose" && s.aGouter ? [parId.get(s.id)?.nom ?? s.id] : [],
                );
                return aGouter.length > 0 ? (
                  <p className={styles.note}>{t("aGouter", { liste: aGouter.join(", ") })}</p>
                ) : null;
              })()}
              {lecture && <p className={styles.lecture}>{t("lectureEnCours")}</p>}
              {voix && (lecture || lireEnArrivant) && (
                <label className={styles.interrupteur}>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={lireEnArrivant}
                    onChange={() => void basculerLireEnArrivant()}
                  />
                  <span>{t("lireEnArrivant")}</span>
                </label>
              )}
              {choixMinuteurs(etape).length > 0 &&
                !enCours.some((m) => m.etape === etape.numero) && (
                  <div className={styles.lancers}>
                    {choixMinuteurs(etape).map((c, i) => (
                      <button
                        key={c.minutes}
                        type="button"
                        className={i === 0 ? styles.lancerPrincipal : styles.lancerAutre}
                        onClick={() => void lancer(etape.numero, etape.temps, c.minutes)}
                      >
                        <span className={styles.lancerDuree}>
                          <svg
                            aria-hidden="true"
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 9v4.5l2.5 2M9.5 2.5h5M4.5 13.5a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0" />
                          </svg>
                          {t("lancer", { duree: ecrireMinutes(c.minutes) })}
                        </span>
                        {c.precision && <span className={styles.mono}>{c.precision}</span>}
                      </button>
                    ))}
                  </div>
                )}
            </div>
            {etape.ingredients.length > 0 && (
              <fieldset className={styles.ingredients}>
                <legend className={styles.lecteur}>{t("ingredientsEtape")}</legend>
                {etape.ingredients.map((id) => aCocher(etape.numero, id))}
              </fieldset>
            )}
          </>
        )}

        {fin && (
          <>
            <p className={styles.surTitre}>{t("bonAppetit")}</p>
            <h2 className={styles.grandTitre}>{t("cestPret")}</h2>
            {noter}
            {recette.conservation.length > 0 && (
              <>
                <h3 className={styles.rubrique}>{t("pourLesRestes")}</h3>
                <ul className={styles.liste} lang={recette.langue}>
                  {recette.conservation.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </>
            )}
            {installation !== "cachee" && !installationRefusee && (
              <div className={styles.installer}>
                <p>
                  <strong>{t("installerTitre")}</strong> {t("installerTexte")}
                </p>
                {installation === "iphone" ? (
                  <p>{t("installerIphone")}</p>
                ) : (
                  <button type="button" className={styles.lien} onClick={() => void installer()}>
                    {t("installer")}
                  </button>
                )}{" "}
                <button
                  type="button"
                  className={styles.lienDiscret}
                  onClick={() => void refuserInstallation()}
                >
                  {t("nonMerci")}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <div hidden={ecran === 0}>{secours}</div>

      <nav className={fin ? styles.navFin : styles.nav} aria-label={t("navEtapes")}>
        {fin ? (
          <NextLink
            href={recette.adresseFiche}
            prefetch={false}
            className={styles.boutonPleinLarge}
          >
            {t("revenirFiche")}
          </NextLink>
        ) : (
          <>
            {ecran === 0 ? (
              <NextLink href={recette.adresseFiche} prefetch={false} className={styles.navAvant}>
                ← {t("fiche")}
              </NextLink>
            ) : (
              <button type="button" className={styles.navAvant} onClick={() => aller(-1)}>
                ← {t("avant")}
              </button>
            )}
            {voix && etape ? (
              <button
                type="button"
                className={styles.navLire}
                aria-label={lecture ? t("stopAide") : t("lireAide")}
                aria-pressed={lecture}
                onClick={() => {
                  if (lecture) {
                    arreterLecture();
                    setLecture(false);
                  } else lire(etape);
                }}
              >
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M4 9v6h4l5 4V5L8 9z" />
                  <path d="M16 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
                </svg>
                <span aria-hidden="true">{lecture ? t("stop") : t("lire")}</span>
              </button>
            ) : (
              <span />
            )}
            <button type="button" className={styles.navSuivante} onClick={() => aller(1)}>
              {ecran === 0 ? t("cestParti") : ecran === total ? t("terminer") : t("suivante")} →
            </button>
          </>
        )}
      </nav>

      <FeuilleMinuteurs
        ref={feuille}
        minuteurs={minuteurs}
        maintenant={maintenant}
        libelle={libelleMinuteur}
        notif={notif}
        langue={recette.langue}
        onChanger={setMinuteurs}
        onLancerLibre={(minutes) => void lancer(0, t("minuteurLibre"), minutes)}
        onDemanderNotif={async () => setNotif(await demanderNotifications())}
      />
    </div>
  );
}
