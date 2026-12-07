import styles from "./Skyder.module.css";

// Fælles skyder til alder (topbaren) og budget (introen). Forælderen ejer værdien.
// - tekst:  det skærmlæsere læser op, fx "23 år" eller "500 kr."
// - onSlip: valgfri. Topbaren bruger den til først at hente kort, når man slipper
export default function Skyder({ id, vaerdi, min, max, trin = 1, tekst, onChange, onSlip }) {
  // Hvor langt håndtaget er trukket. CSS bruger det til den hvide del af sporet
  const procent = ((vaerdi - min) / (max - min)) * 100;

  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={trin}
      value={vaerdi}
      onChange={(e) => onChange(Number(e.target.value))}
      onPointerUp={onSlip}
      onKeyUp={onSlip}
      aria-valuetext={tekst}
      className={styles.skyder}
      style={{ "--fyld": `${procent}%` }}
    />
  );
}
