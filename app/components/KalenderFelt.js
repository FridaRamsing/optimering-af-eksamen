"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  datoTekst,
  iDag,
  laegDageTil,
  laegMaanederTil,
  langDatoTekst,
  maanedTekst,
  ugedag,
  ugerIMaaned,
} from "@/lib/dato";
import { useKlikUdenfor } from "@/lib/useKlikUdenfor";
import styles from "./KalenderFelt.module.css";

// kort vises, og lang læses op af skærmlæsere
const UGEDAGE = [
  { kort: "ma", lang: "mandag" },
  { kort: "ti", lang: "tirsdag" },
  { kort: "on", lang: "onsdag" },
  { kort: "to", lang: "torsdag" },
  { kort: "fr", lang: "fredag" },
  { kort: "lø", lang: "lørdag" },
  { kort: "sø", lang: "søndag" },
];

// Datofelt med kalender. vaerdi er "2026-11-21" eller "" (ingen dato valgt).
// lys = hvidt felt med mørk tekst (introen til eventgeneratoren)
export default function KalenderFelt({ vaerdi, onChange, lys = false }) {
  const boksRef = useRef(null);
  const knapRef = useRef(null);
  const kalenderRef = useRef(null);
  const flytFokus = useRef(false); // Skal fokus flyttes til dagen efter næste rendering?

  const [erAaben, setErAaben] = useState(false);
  const [dagIDag, setDagIDag] = useState(iDag);
  // Den dag, tastaturet er på. Den bestemmer også, hvilken måned der vises
  const [aktivDag, setAktivDag] = useState(dagIDag);

  const luk = useCallback(() => setErAaben(false), []);
  useKlikUdenfor(boksRef, erAaben, luk);

  // Hele kalenderen skal kunne ses, når den åbner
  useEffect(() => {
    if (erAaben) kalenderRef.current?.scrollIntoView({ block: "nearest" });
  }, [erAaben]);

  // Fokus flyttes, når kalenderen åbner, og når man bruger tastaturet.
  // Det sker ikke ved klik på månedspilene, for så ville man miste sin plads
  useEffect(() => {
    if (!erAaben || !flytFokus.current) return;
    flytFokus.current = false;
    kalenderRef.current
      ?.querySelector(`[data-dag="${aktivDag}"]`)
      ?.focus({ preventScroll: true });
  }, [erAaben, aktivDag]);

  // Man kan ikke komme til dage før i dag. Datoer som "2026-11-21" kan sammenlignes som tekst
  function tidligstIDag(dag) {
    return dag < dagIDag ? dagIDag : dag;
  }

  function skiftMaaned(antal) {
    setAktivDag(tidligstIDag(laegMaanederTil(aktivDag, antal)));
  }

  function aabn() {
    const nu = iDag(); // Hentes igen, hvis siden har været åben hen over midnat
    setDagIDag(nu);
    setAktivDag(vaerdi > nu ? vaerdi : nu);
    flytFokus.current = true;
    setErAaben(true);
  }

  // Lukker og sender fokus tilbage til feltet
  function lukOgFokuser() {
    luk();
    knapRef.current.focus({ preventScroll: true });
  }

  function vaelg(dag) {
    onChange(dag);
    lukOgFokuser();
  }

  function vedTastIKalender(e) {
    if (e.key !== "Escape") return;
    e.stopPropagation(); // Lukker kun kalenderen og ikke hele filterpanelet
    lukOgFokuser();
  }

  function vedTastPaaDag(e) {
    const flyt = {
      ArrowLeft: () => laegDageTil(aktivDag, -1),
      ArrowRight: () => laegDageTil(aktivDag, 1),
      ArrowUp: () => laegDageTil(aktivDag, -7),
      ArrowDown: () => laegDageTil(aktivDag, 7),
      Home: () => laegDageTil(aktivDag, -ugedag(aktivDag)), // Mandag
      End: () => laegDageTil(aktivDag, 6 - ugedag(aktivDag)), // Søndag
      PageUp: () => laegMaanederTil(aktivDag, -1),
      PageDown: () => laegMaanederTil(aktivDag, 1),
    };
    if (!flyt[e.key]) return;

    e.preventDefault(); // Siden må ikke scrolle
    const nyDag = tidligstIDag(flyt[e.key]());
    if (nyDag === aktivDag) return;
    flytFokus.current = true;
    setAktivDag(nyDag);
  }

  const erFoersteMaaned = aktivDag.slice(0, 7) <= dagIDag.slice(0, 7);

  return (
    <div
      className={styles.boks}
      ref={boksRef}
      // Lukker, når man går videre med Tab. relatedTarget er det element, der får fokus
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) luk();
      }}
    >
      <button
        ref={knapRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={erAaben}
        className={`${styles.felt} ${lys ? styles.lys : ""} ${
          erAaben || vaerdi ? styles.aktivtFelt : ""
        }`}
        onClick={erAaben ? luk : aabn}
        onKeyDown={erAaben ? vedTastIKalender : undefined}
      >
        <span>
          <span className="kunSkaermlaeser">Dato: </span>
          {vaerdi ? datoTekst(vaerdi) : "Vælg dato"}
        </span>
        <Image
          src={lys ? "/assets/icons/pil-ned-moerk.svg" : "/assets/icons/pil-ned.svg"}
          alt=""
          width={lys ? 32 : 24}
          height={lys ? 32 : 24}
          className={`${styles.pil} ${erAaben ? styles.pilOp : ""}`}
        />
      </button>

      {erAaben && (
        <div
          ref={kalenderRef}
          role="dialog"
          aria-label="Vælg dato"
          className={styles.kalender}
          onKeyDown={vedTastIKalender}
        >
          <div className={styles.top}>
            {/* aria-disabled i stedet for disabled, så knappen ikke mister fokus */}
            <button
              type="button"
              aria-label="Forrige måned"
              aria-disabled={erFoersteMaaned}
              className={styles.maanedKnap}
              onClick={() => !erFoersteMaaned && skiftMaaned(-1)}
            >
              ‹
            </button>
            {/* aria-live: den nye måned læses op, når man skifter */}
            <p className={styles.maaned} aria-live="polite">
              {maanedTekst(aktivDag)}
            </p>
            <button
              type="button"
              aria-label="Næste måned"
              className={styles.maanedKnap}
              onClick={() => skiftMaaned(1)}
            >
              ›
            </button>
          </div>

          {/* role="grid": man flytter rundt mellem dagene med piletasterne */}
          <table role="grid" aria-label={maanedTekst(aktivDag)} className={styles.dage}>
            <thead>
              <tr>
                {UGEDAGE.map((u) => (
                  <th key={u.kort} scope="col" abbr={u.lang}>
                    {u.kort}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ugerIMaaned(aktivDag).map((uge, ugeNr) => (
                <tr key={ugeNr}>
                  {uge.map((dag, i) =>
                    dag ? (
                      <td key={i} role="gridcell" aria-selected={dag === vaerdi}>
                        {/* tabIndex: kun én dag kan nås med Tab. Resten nås med piletasterne */}
                        <button
                          type="button"
                          data-dag={dag}
                          disabled={dag < dagIDag}
                          tabIndex={dag === aktivDag ? 0 : -1}
                          aria-label={langDatoTekst(dag)}
                          aria-current={dag === dagIDag ? "date" : undefined}
                          className={`${styles.dag} ${dag === dagIDag ? styles.iDag : ""} ${
                            dag === vaerdi ? styles.valgt : ""
                          }`}
                          onClick={() => vaelg(dag)}
                          onKeyDown={vedTastPaaDag}
                        >
                          {Number(dag.slice(8))}
                        </button>
                      </td>
                    ) : (
                      <td key={i} role="gridcell" />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.bund}>
            {vaerdi && (
              <button type="button" className={styles.ryd} onClick={() => vaelg("")}>
                Ryd<span className="kunSkaermlaeser"> dato</span>
              </button>
            )}
            <p className={styles.note}>Tidligere datoer kan ikke vælges</p>
          </div>
        </div>
      )}
    </div>
  );
}
