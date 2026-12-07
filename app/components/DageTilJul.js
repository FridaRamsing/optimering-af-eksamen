"use client"; // Dagen skal regnes ud hos brugeren – ikke da siden blev bygget

import { useSyncExternalStore } from "react";
import { iDag } from "@/lib/dato";
import styles from "./DageTilJul.module.css";

// Datoen ændrer sig ikke, mens siden er åben, så der er intet at lytte på
const ingenLytter = () => () => {};

// Mærket "15 DAGE TIL JULEAFTEN" på Juletid-kortet. Vises kun frem til juleaften
export default function DageTilJul() {
  // Under build/server findes "i dag" ikke → null, så viser vi intet (ingen hydration-fejl)
  const dag = useSyncExternalStore(ingenLytter, iDag, () => null);
  if (!dag) return null;

  const juleaften = `${dag.slice(0, 4)}-12-24`;
  // Forskellen i millisekunder → dage
  const dage = Math.round((new Date(juleaften) - new Date(dag)) / 86_400_000);
  if (dage < 0) return null;

  let tekst = `${dage} dage til juleaften`;
  if (dage === 1) tekst = "1 dag til juleaften";
  if (dage === 0) tekst = "Det er juleaften i dag";

  return <span className={styles.maerke}>{tekst}</span>;
}
