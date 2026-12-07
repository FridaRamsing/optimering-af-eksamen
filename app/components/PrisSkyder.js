"use client";

import { kr, PRIS_MAX, prisTekst } from "@/lib/pris";
import styles from "./PrisSkyder.module.css";

const TRIN = 50; // Skyderen flytter sig 50 kr. ad gangen

// Skyder med to håndtag. vaerdi = [min, max]. onChange får et nyt [min, max]
// - id: skal være unikt, når skyderen står flere steder på samme side
// - onSlip: valgfri. Topbaren bruger den til først at hente events, når man slipper
// - hvid: hvide håndtag og streg (eventgenerator-bjælken)
// - kompakt: uden Fra/Til-felterne (den lille bjælke)
export default function PrisSkyder({ vaerdi, onChange, id = "pris", onSlip, hvid, kompakt }) {
  const [min, max] = vaerdi;
  const labelId = `${id}-label`;
  const tilTekst = max === PRIS_MAX ? `${kr(PRIS_MAX)}+ kr.` : `${kr(max)} kr.`;

  return (
    <div
      className={`${styles.skyder} ${hvid ? styles.hvid : ""}`}
      role="group"
      aria-labelledby={labelId}
    >
      <div className={styles.top}>
        <p id={labelId} className={styles.label}>Pris</p>
        <p className={styles.status}>{prisTekst(vaerdi)}</p>
      </div>

      {/* To range-inputs oven i hinanden. Den blå streg viser det valgte spænd */}
      <div className={styles.spor}>
        <div
          className={styles.valgt}
          style={{
            left: `calc(11px + (100% - 22px) * ${min / PRIS_MAX})`,
            width: `calc((100% - 22px) * ${(max - min) / PRIS_MAX})`,
          }}
        />
        <input
          type="range"
          min={0}
          max={PRIS_MAX}
          step={TRIN}
          value={min}
          // "Fra" må ikke komme forbi "til"
          onChange={(e) => onChange([Math.min(Number(e.target.value), max - TRIN), max])}
          aria-label="Pris fra"
          aria-valuetext={`${kr(min)} kr.`}
          onPointerUp={onSlip}
          onKeyUp={onSlip}
          className={styles.range}
        />
        <input
          type="range"
          min={0}
          max={PRIS_MAX}
          step={TRIN}
          value={max}
          onChange={(e) => onChange([min, Math.max(Number(e.target.value), min + TRIN)])}
          aria-label="Pris til"
          aria-valuetext={tilTekst}
          onPointerUp={onSlip}
          onKeyUp={onSlip}
          className={styles.range}
        />
      </div>

      {/* Fra / Til – vises ikke i den lille bjælke */}
      {!kompakt && (
        <div className={styles.felter}>
          <div className={styles.felt}>
            <span className={styles.feltLabel}>Fra</span>
            <span className={styles.feltVaerdi}>{kr(min)} kr.</span>
          </div>
          <span className={styles.streg} aria-hidden="true">–</span>
          <div className={styles.felt}>
            <span className={styles.feltLabel}>Til</span>
            <span className={styles.feltVaerdi}>{tilTekst}</span>
          </div>
        </div>
      )}
    </div>
  );
}
