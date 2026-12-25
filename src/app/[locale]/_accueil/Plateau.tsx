"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { adresseDuPlat, Plat } from "@/components/Plat/Plat";
import { Dessin } from "@/components/Navigation/Dessin";
import { lireChoix } from "@/lib/domain/choix";
import { boucler, PLACES, rangSurPlace, tailleSurPlace } from "@/lib/domain/plateau";
import { garderPlat, lire, useChoix } from "./memoire";
import styles from "./Plateau.module.css";

export interface PlatDuPlateau {
  slug: string;
  titre: string;
  lieu: string;
  minutes: number;
  region: string;
  href: string;
  /** Étiquettes de l'accueil auxquelles il répond : « rapide vegan ». */
  choix: string;
  /** Allergènes et régimes qu'il ne respecte pas : « gluten vegan ». */
  pasPour: string;
}

/** Le doigt parcourt cette distance (px) pour faire passer un plat. */
const PAS = 170;
const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** « Ma table » évite ce plat : lu sur l'appareil, jamais envoyé. */
function evite(plat: PlatDuPlateau) {
  const mots = plat.pasPour.split(" ");
  return (document.documentElement.dataset.table ?? "")
    .split(" ")
    .some((m) => m && mots.includes(m));
}

/**
 * Le plateau tournant de l'accueil (planche « L'accueil passe à table », A) : on le fait tourner au
 * doigt, avec les flèches ou au hasard ; le plat de devant donne son nom et sa nappe. Huit images
 * suffisent, quel que soit le nombre de recettes : celles qui passent derrière changent de plat.
 * Le mouvement est écrit directement dans la page, sans repasser par React à chaque image.
 */
export function Plateau({ plats }: { plats: PlatDuPlateau[] }) {
  const t = useTranslations("Accueil");
  const choix = useChoix();
  const poses = lireChoix(choix);
  const liste = poses.length
    ? plats.filter((p) => poses.every((c) => p.choix.split(" ").includes(c)))
    : plats;

  const [devant, setDevant] = useState(0);
  const [annonce, setAnnonce] = useState("");
  const tour = useRef<HTMLDivElement>(null);
  const lien = useRef<HTMLAnchorElement>(null);
  const position = useRef(0);
  const image = useRef(0);
  const doigt = useRef<{ x: number; depart: number; dernier: number; t: number; v: number }>(null);

  const total = liste.length;
  const plat = liste[boucler(devant, total)] ?? plats[0]!;

  /** Met chaque plat à sa place pour la position du moment. */
  const dessiner = useCallback(
    (p: number) => {
      position.current = p;
      if (!tour.current) return;
      tour.current.style.transform = `rotate(${(-p * 360) / PLACES}deg)`;
      [...tour.current.children].forEach((place, i) => {
        const rang = rangSurPlace(i, p);
        const img = place.firstElementChild as HTMLImageElement;
        const adresse = adresseDuPlat(liste[boucler(rang, total)]!.slug);
        if (img.getAttribute("src") !== adresse) img.src = adresse;
        img.style.transform = `scale(${tailleSurPlace(rang, p)})`;
        // Un seul plat à montrer : pas de jumeaux autour.
        img.style.visibility = total === 1 && rang !== Math.round(p) ? "hidden" : "";
      });
      setDevant(Math.round(p));
    },
    [liste, total],
  );

  // Nouvelle liste (étiquettes) ou retour sur la page : le plat déjà vu revient devant.
  useEffect(() => {
    cancelAnimationFrame(image.current);
    const vu = liste.findIndex((p) => p.slug === lire("wkPlat"));
    dessiner(Math.max(0, vu));
    // `liste` ne dépend que des étiquettes choisies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choix]);

  useEffect(() => () => cancelAnimationFrame(image.current), []);

  function aller(but: number, duree = 420) {
    cancelAnimationFrame(image.current);
    const depart = position.current;
    const arrivee = liste[boucler(but, total)]!;
    const finir = () => {
      dessiner(but);
      garderPlat(arrivee.slug);
      setAnnonce(arrivee.titre);
    };
    if (calme() || depart === but) return finir();
    let debut = 0;
    const avancer = (maintenant: number) => {
      debut ||= maintenant;
      const k = Math.min(1, (maintenant - debut) / duree);
      if (k === 1) return finir();
      dessiner(depart + (but - depart) * (1 - (1 - k) ** 3));
      image.current = requestAnimationFrame(avancer);
    };
    image.current = requestAnimationFrame(avancer);
  }

  const suivant = (sens: 1 | -1) => aller(Math.round(position.current) + sens);

  /** Un autre plat au hasard, parmi ceux que « ma table » accepte. */
  function auHasard() {
    const ici = Math.round(position.current);
    const possibles = Array.from({ length: total }, (_, i) => i).filter(
      (i) => i !== boucler(ici, total) && !evite(liste[i]!),
    );
    const but = possibles[Math.floor(Math.random() * possibles.length)];
    if (but === undefined) return;
    new Image().src = adresseDuPlat(liste[but]!.slug);
    const pas = boucler(but - ici, total);
    // Au moins six plats défilent : on voit le plateau tourner.
    aller(ici + pas + (pas < 6 ? total * Math.ceil((6 - pas) / total) : 0), 1700);
  }

  function lacher(e: PointerEvent) {
    const d = doigt.current;
    doigt.current = null;
    if (!d) return;
    if (Math.abs(e.clientX - d.x) >= 6) {
      // L'élan ne compte que si le doigt bougeait encore : arrêté, le plat choisi reste devant.
      const elan = e.timeStamp - d.t < 80 ? Math.max(-3, Math.min(3, d.v * 1.6)) : 0;
      return aller(Math.round(position.current - elan), 520);
    }
    // Un toucher pendant qu'il tourne l'arrête, sans rien ouvrir.
    if (!Number.isInteger(d.depart)) return aller(Math.round(d.depart));
    // Un simple toucher : le plat de devant s'ouvre, celui d'à côté passe devant.
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const ecart = (e.clientX - left) / width - 0.5;
    if (Math.abs(ecart * width) < 110) lien.current?.click();
    else suivant(ecart > 0 ? 1 : -1);
  }

  return (
    <section
      aria-label={t("plateau")}
      className={styles.plateau}
      data-nappe={plat.region}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        suivant(e.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div
        className={styles.prise}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          cancelAnimationFrame(image.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          doigt.current = {
            x: e.clientX,
            depart: position.current,
            dernier: e.clientX,
            t: e.timeStamp,
            v: 0,
          };
        }}
        onPointerMove={(e) => {
          const d = doigt.current;
          if (!d) return;
          if (e.timeStamp > d.t) d.v = (e.clientX - d.dernier) / (e.timeStamp - d.t);
          d.dernier = e.clientX;
          d.t = e.timeStamp;
          dessiner(d.depart - (e.clientX - d.x) / PAS);
        }}
        onPointerUp={lacher}
        onPointerCancel={() => {
          if (doigt.current) aller(Math.round(position.current));
          doigt.current = null;
        }}
      >
        <div className={styles.bois} />
        <div ref={tour} className={styles.tour}>
          {Array.from({ length: PLACES }, (_, place) => {
            const rang = rangSurPlace(place, 0);
            return (
              <div key={place} style={{ transform: `rotate(${(place * 360) / PLACES}deg)` }}>
                <Plat slug={plats[boucler(rang, plats.length)]!.slug} premier={rang === 0} />
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.devant}>
        <h2>{plat.titre}</h2>
        <p data-pas-pour={plat.pasPour}>
          <span className={styles.infos}>
            {plat.lieu} · {t("minutes", { n: plat.minutes })}
          </span>
          <span className={styles.pasPour}>{t("pasPourTable")}</span>
        </p>
        <div className={styles.actions}>
          <button type="button" aria-label={t("precedent")} onClick={() => suivant(-1)}>
            <Dessin taille={26}>
              <path d="M15 5l-7 7 7 7" />
            </Dessin>
          </button>
          <Link ref={lien} href={plat.href} prefetch={false} onClick={() => garderPlat(plat.slug)}>
            {t("voirRecette")}
            <span className={styles.lecteur}> : {plat.titre}</span>
          </Link>
          <button type="button" className={styles.hasard} onClick={auHasard}>
            {t("auHasard")}
          </button>
          <button type="button" aria-label={t("suivant")} onClick={() => suivant(1)}>
            <Dessin taille={26}>
              <path d="M9 5l7 7-7 7" />
            </Dessin>
          </button>
        </div>
        <p aria-live="polite" className={styles.lecteur}>
          {annonce}
        </p>
      </div>
    </section>
  );
}
