import { Suspense } from "react";
import styles from "./page.module.css";
import StjerneBaggrund from "@/app/components/StjerneBaggrund";
import KoeBaggrund from "@/app/components/KoeBaggrund";
import KoeProgress from "@/app/components/KoeProgress";
import KoeSlider from "@/app/components/KoeSlider";

export const metadata = { title: "Du er i kø" };

export default function KoePage() {
  return (
    <main>
      <section className={styles.koe}>
        {/* Stjernehimlen bag det hele – ses under billedet på brede skærme */}
        <StjerneBaggrund />

        {/* Eventets hero-billede fra Supabase (event-id står i URL'en).
            useSearchParams kræver Suspense ved statisk build */}
        <div className={styles.billedRamme}>
          <Suspense fallback={null}>
            <KoeBaggrund className={styles.billede} />
          </Suspense>
        </div>

        {/* Den mørke bue i bunden – stjernehimlen ligger inde i den */}
        <div className={styles.bue} aria-hidden="true">
          <StjerneBaggrund />
        </div>

        {/* Stjernen der rejser langs buens kant */}
        <Suspense fallback={null}>
          <KoeSlider />
        </Suspense>

        <div className={styles.indhold}>
          <h1 className={styles.overskrift}>Du er nr. 88 i køen</h1>
          <p className={styles.ventetid}>Forventet ventetid: 3 minutter</p>
          {/* Progress-baren er skjult for skærmlæsere, så de får denne tekst i stedet */}
          <p className="kunSkaermlaeser">
            Du bliver automatisk sendt videre til pladsvalg.
          </p>
          <KoeProgress />
        </div>
      </section>
    </main>
  );
}
