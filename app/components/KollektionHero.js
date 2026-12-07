import Image from "next/image";
import TilbageKnap from "./TilbageKnap";
import styles from "./KollektionHero.module.css";

// Toppen af en kollektionsside: stort billede, titel, gul undertitel og beskrivelse
export default function KollektionHero({ kollektion }) {
  return (
    <section className={styles.hero}>
      <Image
        src={kollektion.billede}
        alt=""
        fill
        preload
        sizes="100vw"
        className={styles.billede}
      />
      <TilbageKnap />

      <div className={styles.indhold}>
        <span className={styles.streg} aria-hidden="true" />
        <h1 className={styles.titel}>{kollektion.titel}</h1>
        <p className={styles.undertitel}>{kollektion.undertitel}</p>
        <p className={styles.beskrivelse}>{kollektion.beskrivelse}</p>
      </div>
    </section>
  );
}
