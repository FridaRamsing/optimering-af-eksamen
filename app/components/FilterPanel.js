// Kører i browseren, fordi panelet skal åbne/lukke og huske brugerens valg
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { lavUrl } from "@/lib/filterUrl";
import { byNavn } from "@/lib/eventFiltre";
import { laesPris, PRIS_MAX } from "@/lib/pris";
import { useKlikUdenfor } from "@/lib/useKlikUdenfor";
import Dropdown from "./Dropdown";
import KalenderFelt from "./KalenderFelt";
import PrisSkyder from "./PrisSkyder";
import styles from "./FilterPanel.module.css";

// Så mange genrer vises ud over "Alle", før man folder resten ud
const ANTAL_SYNLIGE = 4;

// "Filtrer"-knappen og panelet, der folder ud under den
// felt er det filter, knapperne styrer: "genre" på kategorisiden og "kategori" i generatoren
export default function FilterPanel({ sti, filtre, felt, muligheder, byer, antalAktive }) {
  const router = useRouter();
  const [erAaben, setErAaben] = useState(false);

  // Kladde: brugerens valg i panelet. Bruges først, når man klikker "Vis resultater"
  const [valg, setValg] = useState("");
  const [prisSpaend, setPrisSpaend] = useState([0, PRIS_MAX]);
  const [dato, setDato] = useState("");
  // null = intet valgt endnu ("Vælg by"), "" = "Alle byer"
  const [by, setBy] = useState(null);
  const [visAlle, setVisAlle] = useState(false); // Er alle genrer foldet ud?

  const wrapperRef = useRef(null);
  const knapRef = useRef(null);
  const panelRef = useRef(null);

  // Ved åbning starter kladden med de filtre, der allerede står i URL'en
  function aaben() {
    setValg(filtre[felt] ?? "");
    setPrisSpaend(laesPris(filtre.pris));
    setDato(filtre.dato ?? "");
    setBy(byNavn(filtre.by) ?? null);
    setVisAlle(false);
    setErAaben(true);
  }

  // Lukker og sender fokus tilbage til knappen (vigtigt for tastaturbrugere)
  function luk() {
    setErAaben(false);
    knapRef.current?.focus({ preventScroll: true });
  }

  const lukUdenFokus = useCallback(() => setErAaben(false), []);
  useKlikUdenfor(wrapperRef, erAaben, lukUdenFokus);

  // Flyt fokus ind i panelet, når det åbner
  useEffect(() => {
    // preventScroll: browseren må ikke scrolle siden, når fokus flyttes
    if (erAaben) panelRef.current?.focus({ preventScroll: true });
  }, [erAaben]);

  // Escape lukker panelet. Er kalenderen eller bylisten åben, lukker de først,
  // fordi de stopper tastetrykket med stopPropagation
  function vedTast(e) {
    if (e.key === "Escape" && erAaben) luk();
  }

  // De første genrer vises altid. Er en skjult genre valgt, vises den også
  const synlige = visAlle
    ? muligheder
    : muligheder.filter((m, i) => i < ANTAL_SYNLIGE || m.vaerdi === valg);
  const antalSkjulte = muligheder.length - synlige.length;

  // Byen fra URL'en skal kunne ses, også selvom den ikke er på listen
  const alleByer = by && !byer.includes(by) ? [by, ...byer] : byer;
  const byMuligheder = [
    { vaerdi: "", tekst: "Alle byer" },
    ...alleByer.map((b) => ({ vaerdi: b, tekst: b })),
  ];

  function nulstil() {
    setValg("");
    setPrisSpaend([0, PRIS_MAX]);
    setDato("");
    setBy(null);
  }

  // Lægger alle valg i URL'en på én gang. Siden henter så de filtrerede events
  function visResultater() {
    const [min, max] = prisSpaend;
    // Intet prisfilter, hvis hele spændet er valgt. "2.000+" giver "300-" (ingen øvre grænse)
    const pris =
      min > 0 || max < PRIS_MAX ? `${min}-${max < PRIS_MAX ? max : ""}` : undefined;

    // ...filtre beholder det, panelet ikke styrer (fx alder, køn og sortering)
    router.push(lavUrl(sti, { ...filtre, [felt]: valg, pris, dato, by }), { scroll: false });
    setErAaben(false);
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef} onKeyDown={vedTast}>
      <button
        ref={knapRef}
        type="button"
        className={`${styles.filtrer} ${antalAktive > 0 || erAaben ? styles.aktiv : ""}`}
        onClick={erAaben ? luk : aaben}
        aria-expanded={erAaben}
        aria-controls="filter-panel"
      >
        <Image src="/assets/icons/filter.svg" alt="" width={24} height={24} />
        Filtrer
        {antalAktive > 0 && <span className={styles.antal}>{antalAktive}</span>}
      </button>

      {erAaben && (
        <div
          id="filter-panel"
          ref={panelRef}
          className={styles.panel}
          role="dialog"
          aria-labelledby="filter-titel"
          tabIndex={-1}
        >
          <div className={styles.top}>
            <h2 id="filter-titel" className={styles.titel}>Filtrér</h2>
            <button type="button" className={styles.luk} onClick={luk} aria-label="Luk filtre">
              <Image src="/assets/icons/luk.svg" alt="" width={20} height={20} />
            </button>
          </div>

          {/* ===== Kategori (genrer) ===== */}
          <div className={styles.sektion} role="group" aria-labelledby="filter-kategori">
            <p id="filter-kategori" className={styles.label}>Kategori</p>
            <div id="filter-genrer" className={styles.genrer}>
              <button
                type="button"
                className={`${styles.genre} ${!valg ? styles.valgt : ""}`}
                aria-pressed={!valg}
                onClick={() => setValg("")}
              >
                Alle
              </button>
              {synlige.map((m) => (
                <button
                  key={m.vaerdi}
                  type="button"
                  className={`${styles.genre} ${valg === m.vaerdi ? styles.valgt : ""}`}
                  aria-pressed={valg === m.vaerdi}
                  onClick={() => setValg(m.vaerdi)}
                >
                  {m.tekst}
                </button>
              ))}
            </div>

            {/* Knappen vises kun, hvis der er noget at folde ud eller sammen */}
            {(antalSkjulte > 0 || (visAlle && muligheder.length > ANTAL_SYNLIGE)) && (
              <button
                type="button"
                className={styles.seMere}
                aria-expanded={visAlle}
                aria-controls="filter-genrer"
                onClick={() => setVisAlle(!visAlle)}
              >
                <span>{visAlle ? "Se færre" : `Se +${antalSkjulte} mere`}</span>
                <Image
                  src="/assets/icons/pil-ned.svg"
                  alt=""
                  width={20}
                  height={20}
                  className={visAlle ? styles.pilOp : undefined}
                />
              </button>
            )}
          </div>

          <hr className={styles.streg} />

          {/* ===== Pris ===== */}
          <PrisSkyder vaerdi={prisSpaend} onChange={setPrisSpaend} />

          <hr className={styles.streg} />

          {/* ===== Dato (kun den valgte dag) ===== */}
          <div className={styles.sektion}>
            <p className={styles.label}>Dato</p>
            <KalenderFelt vaerdi={dato} onChange={setDato} />
          </div>

          {/* ===== Byer ===== */}
          <div className={styles.sektion}>
            <p className={styles.label}>Byer</p>
            <Dropdown
              label="Byer"
              pladsholder="Vælg by"
              muligheder={byMuligheder}
              vaerdi={by}
              onChange={setBy}
            />
          </div>

          <div className={styles.bund}>
            <button type="button" className={styles.nulstil} onClick={nulstil}>
              Nulstil
            </button>
            <button type="button" className={styles.vis} onClick={visResultater}>
              Vis resultater
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
