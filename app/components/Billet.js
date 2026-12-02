import styles from "./Billet.module.css";

// Én billet i "Din ordre". Alle oplysningerne kommer som props fra arrayet i siden.
// { nr, titel, ... } pakker props ud, så vi kan skrive "titel" i stedet for "props.titel".
// Ingen "use client" – billetten viser kun data og har ingen state.
// Bruges før købet ("Dit valg" og "Din ordre"), så den har ingen QR-kode.
// Den købte billet med QR-kode ligger i BilletKort.js
export default function Billet({ nr, titel, info, omraade, raekke, plads, pris }) {
  return (
    // <article>, fordi billetten er en selvstændig ting, der giver mening alene
    <article className={styles.billet}>
      {/* Venstre: blå boks med nummeret */}
      <div className={styles.nummer}>#{nr}</div>

      {/* Midten: koncert og plads */}
      <div className={styles.midte}>
        <h3 className={styles.titel}>{titel}</h3>
        <p className={styles.info}>{info}</p>

        {/* <dl> = beskrivelsesliste: <dt> er overskriften (OMRÅDE), <dd> er værdien (Parket).
            Det passer præcis til "navn: værdi"-par, og skærmlæsere læser dem sammen. */}
        <dl className={styles.detaljer}>
          <div>
            <dt>Område</dt>
            <dd>{omraade}</dd>
          </div>
          <div>
            <dt>Række</dt>
            <dd>{raekke}</dd>
          </div>
          <div>
            <dt>Plads</dt>
            <dd>{plads}</dd>
          </div>
        </dl>
      </div>

      {/* Højre: prisen – adskilt af en stiplet streg med "huller" */}
      <div className={styles.hoejre}>
        <p className={styles.prisLabel}>Pris</p>
        <p className={styles.pris}>{pris} DKK</p>
      </div>
    </article>
  );
}
