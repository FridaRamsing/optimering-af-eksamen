import Image from "next/image";
import Link from "next/link";
import { kollektionUrl } from "@/lib/kollektioner";
import styles from "./KollektionKort.module.css";

// Kort til én kollektion: billede med titel og undertitel nederst til venstre.
// stoerrelse: "lille" (rækkerne), "mellem" (forsidens gitter) eller "stor" (forsidens store kort)
// tekst: valgfri – ellers bruges kollektionens kortTekst. maerke: valgfrit mærke over titlen
export default function KollektionKort({ kollektion, stoerrelse = "lille", tekst, maerke, sizes }) {
  return (
    <Link href={kollektionUrl(kollektion.slug)} className={`${styles.kort} ${styles[stoerrelse]}`}>
      <Image
        src={kollektion.billede}
        alt=""
        fill
        sizes={sizes ?? "(max-width: 600px) 70vw, 312px"}
        className={styles.billede}
      />
      {maerke}
      <span className={styles.tekster}>
        <span className={styles.titel}>{kollektion.titel}</span>
        <span className={styles.undertitel}>{tekst ?? kollektion.kortTekst}</span>
      </span>
    </Link>
  );
}
