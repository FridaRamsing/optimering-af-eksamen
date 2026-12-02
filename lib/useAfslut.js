"use client";
import { useCallback, useEffect, useRef } from "react";

// Sørger for, at brugeren altid kommer videre efter en animation.
// Lottie starter ikke, hvis brugeren har slået "Reducer bevægelse" til, og så kommer
// "complete" aldrig. Derfor går vi også videre, når der er gået maksTid millisekunder.
// Returnerer en funktion, som skal kaldes, når animationen er færdig
export function useAfslut(onFaerdig, maksTid) {
  const nyesteOnFaerdig = useRef(onFaerdig);
  const erAfsluttet = useRef(false); // onFaerdig må kun blive kaldt én gang

  // Gemmer den nyeste funktion, så timeren ikke starter forfra ved hver rendering
  useEffect(() => {
    nyesteOnFaerdig.current = onFaerdig;
  }, [onFaerdig]);

  const afslut = useCallback(() => {
    if (erAfsluttet.current) return;
    erAfsluttet.current = true;
    nyesteOnFaerdig.current();
  }, []);

  useEffect(() => {
    const timer = setTimeout(afslut, maksTid);
    return () => clearTimeout(timer); // Oprydning, hvis man forlader siden
  }, [afslut, maksTid]);

  return afslut;
}
