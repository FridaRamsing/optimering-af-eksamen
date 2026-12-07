"use client"; /* skyderen skal reagere på brugeren */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import PrisSkyder from "./PrisSkyder";
import { laesPris, skrivPris } from "@/lib/pris";
import { lavUrl } from "@/lib/filterUrl";
import styles from "./GeneratorTopbar.module.css";

// filtre kommer fra URL'en (via page.js). maerker er de blå filter-mærker
export default function GeneratorTopbar({ filtre, maerker }) {
  const router = useRouter();
  const topbarRef = useRef(null);

  // Prisen på skyderen. Ændres med det samme, mens man trækker
  const [visPris, setVisPris] = useState(laesPris(filtre.pris));
  const [forrigePris, setForrigePris] = useState(filtre.pris);
  const [erLille, setErLille] = useState(false);

  // Skifter prisen i URL'en (fx fra filterpanelet eller tilbage-knappen), skal skyderen følge med
  if (filtre.pris !== forrigePris) {
    setForrigePris(filtre.pris);
    setVisPris(laesPris(filtre.pris));
  }

  // Vis den lille topbar, når den store er scrollet op bag headeren
  useEffect(() => {
    // Læser headerens højde fra CSS: "89px" → 89
    const headerHoejde = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--header-hoejde"),
    );
    const observer = new IntersectionObserver(
      ([element]) => {
        setErLille(!element.isIntersecting && element.boundingClientRect.top < headerHoejde);
      },
      // Det øverste af skærmen er dækket af headeren og tæller derfor ikke som synligt
      { rootMargin: `-${headerHoejde}px 0px 0px 0px` },
    );
    observer.observe(topbarRef.current);
    return () => observer.disconnect(); // Oprydning, når komponenten forsvinder
  }, []);

  // Kører, når man slipper skyderen (mus/finger) eller slipper en piletast.
  // ...filtre beholder alder, køn, kategori, dato, by og sortering
  function slipPris() {
    const pris = skrivPris(visPris); // [300, 600] → "300-600"
    if (pris === filtre.pris) return; // Samme pris som før – intet at hente
    router.push(lavUrl("/eventgenerator", { ...filtre, pris }), { scroll: false });
  }

  const prisProps = { vaerdi: visPris, onChange: setVisPris, onSlip: slipPris, hvid: true };

  return (
    <>
      {/* inert: den store bar kan ikke få tastaturfokus, mens den er scrollet væk */}
      <section ref={topbarRef} className={styles.topbar} inert={erLille}>
        <div className={styles.tekster}>
          <h1 className={styles.titel}>Populære events</h1>
          <p className={styles.undertitel}>Som er i rampelyset lige nu</p>
        </div>
        <div className={styles.pris}>
          <PrisSkyder id="topbar-pris" {...prisProps} />
        </div>
      </section>

      {erLille && (
        <section className={styles.lille} aria-label="Dine valg">
          <div className={styles.venstre}>
            <p className={styles.lilleTitel}>Populære events</p>
            <div className={styles.lilleMaerker}>{maerker}</div>
          </div>
          <div className={styles.lillePris}>
            <PrisSkyder id="lille-topbar-pris" kompakt {...prisProps} />
          </div>
        </section>
      )}
    </>
  );
}
