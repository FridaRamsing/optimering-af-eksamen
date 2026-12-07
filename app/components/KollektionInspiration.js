import Link from "next/link";
import { findKollektion } from "@/lib/kollektioner";
import KollektionKort from "./KollektionKort";
import DageTilJul from "./DageTilJul";
import styles from "./KollektionInspiration.module.css";

// Rækkefølgen i gitteret fra Figma: sæsonen stort til venstre, fire små øverst, to brede nederst
const saeson = findKollektion("juletid");
const raekkefoelge = ["syng-med", "ud-med-vennerne", "for-store-og-smaa", "sker-i-weekenden", "date-night", "gaver"];
const resten = raekkefoelge.map(findKollektion).filter(Boolean);

// Forsidens "Mangler du inspiration?" – erstatter det gamle gaveide-banner
export default function KollektionInspiration() {
  return (
    <section className={styles.boks} aria-labelledby="inspiration">
      <div className={styles.top}>
        <div className={styles.tekster}>
          <span className={styles.streg} aria-hidden="true" />
          <h2 id="inspiration" className={styles.titel}>
            Mangler du inspiration?
          </h2>
          <p className={styles.tekst}>
            Vi hjælper dig med at udforske oplevelser til enhver anledning
          </p>
        </div>
        <Link href="/eventgenerator" className={styles.knap}>
          Eventgenerator
        </Link>
      </div>

      <ul className={styles.gitter}>
        <li className={styles.stor}>
          <KollektionKort
            kollektion={saeson}
            stoerrelse="stor"
            maerke={<DageTilJul />}
            sizes="(max-width: 1100px) 100vw, 480px"
          />
        </li>
        {resten.map((kollektion) => (
          <li key={kollektion.slug}>
            <KollektionKort
              kollektion={kollektion}
              stoerrelse="mellem"
              tekst={kollektion.forsideTekst}
              sizes="(max-width: 1100px) 50vw, 400px"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
