import { kollektioner } from "@/lib/kollektioner";
import KollektionKort from "./KollektionKort";
import styles from "./KollektionRaekke.module.css";

// Vandret række med alle kollektioner, der kan scrolles sidelæns.
// undtagen: valgfri slug, der ikke skal vises (den kollektion, man allerede står på)
export default function KollektionRaekke({ undtagen }) {
  return (
    <ul className={styles.raekke}>
      {kollektioner
        .filter((k) => k.slug !== undtagen)
        .map((kollektion) => (
          <li key={kollektion.slug}>
            <KollektionKort kollektion={kollektion} />
          </li>
        ))}
    </ul>
  );
}
