import Link from "next/link";
import StjerneBaggrund from "@/app/components/StjerneBaggrund";
import styles from "./not-found.module.css";

export const metadata = { title: "Siden findes ikke" };

// Next viser denne side, når en URL ikke findes, eller når vi kalder notFound().
// Header og Footer kommer automatisk fra app/layout.js
export default function NotFound() {
  return (
    <main className={styles.side}>
      <StjerneBaggrund />

      <div className={styles.indhold}>
        {/* aria-hidden: det store tal er pynt, og overskriften forklarer fejlen */}
        <p className={styles.tal} aria-hidden="true">
          404
        </p>
        <h1 className={styles.titel}>Siden findes ikke</h1>
        <p className={styles.tekst}>
          Linket er måske forkert, eller også er siden blevet fjernet. Find en ny
          oplevelse herfra.
        </p>

        <div className={styles.knapper}>
          <Link href="/" className={styles.knapBlaa}>
            Gå til forsiden
          </Link>
          <Link href="/eventgenerator" className={styles.knapKant}>
            Prøv Eventgenerator
          </Link>
        </div>
      </div>
    </main>
  );
}
