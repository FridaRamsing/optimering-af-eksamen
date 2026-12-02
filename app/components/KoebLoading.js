"use client";
import { Lottie } from "lottie-react";
import { useAfslut } from "@/lib/useAfslut";
import { sti } from "@/lib/sti";
import styles from "./KoebLoading.module.css";

// Animationen varer 7,5 sekunder. Efter 10 sekunder går vi videre under alle omstændigheder
const MAKS_VENTETID = 10000;

export default function KoebLoading({ onFaerdig }) {
  const afslut = useAfslut(onFaerdig, MAKS_VENTETID);

  return (
    <div className={styles.loading} role="status">
      <h2 className={styles.overskrift}>Vi behandler dit køb</h2>

      <Lottie
        src={sti("/assets/lotties/loading-stjerne-streg.json")}
        autoplay
        loop={false}
        className={styles.animation}
        aria-hidden="true"
        subscriptions={{ complete: afslut }} // Kører onFaerdig (én gang), når animationen er færdig
      />

      <p className={styles.undertekst}>
        Luk ikke siden. Det tager kun et øjeblik.
      </p>
    </div>
  );
}
