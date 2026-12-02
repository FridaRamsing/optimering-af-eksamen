"use client"; // Lottie og useRouter kører i browseren, så komponenten skal være en client component
import { Lottie } from "lottie-react";
import { sti } from "@/lib/sti";
import { lavUrl } from "@/lib/filterUrl";
import { useAfslut } from "@/lib/useAfslut";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./KoeSlider.module.css";

// Animationen varer 9 sekunder. Efter 12 sekunder går vi videre under alle omstændigheder
const MAKS_VENTETID = 12000;

export default function KoeSlider() {
  const router = useRouter(); // Giver adgang til at skifte side fra JavaScript

  // Eventet og datoen fra datovælgeren, fx /koe?event=8&dato=1
  const { event, dato } = Object.fromEntries(useSearchParams());

  // Videre til pladsvalg med samme event og dato.
  // replace: tilbage-knappen fører til eventet og ikke tilbage i køen
  function gaaTilPladser() {
    router.replace(lavUrl("/pladser", { event, dato }));
  }

  const afslut = useAfslut(gaaTilPladser, MAKS_VENTETID);

  return (
    <Lottie
      src={sti("/assets/lotties/slider-stjerne-koe-loading.json")}
      autoplay
      loop={false} // Stjernen rejser én gang hen over buen
      className={styles.slider}
      aria-hidden="true"
      subscriptions={{ complete: afslut }} // Kører gaaTilPladser (én gang), når stjernen er færdig
    />
  );
}
