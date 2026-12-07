"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useKlikUdenfor } from "@/lib/useKlikUdenfor";
import styles from "./Dropdown.module.css";

// Fælles dropdown til byer og sortering.
// Fokus bliver på knappen. aria-activedescendant fortæller skærmlæsere, hvilket valg man er på.
// - label:       navnet, som skærmlæsere læser op
// - muligheder:  [{ vaerdi: "dato", tekst: "Dato (tidligste)" }, ...]
// - vaerdi:      det valgte. null = intet valgt, så pladsholderen vises
// - svaevende:   true = listen ligger oven på siden i stedet for at skubbe indholdet ned
// - lys:         true = hvidt felt med mørk tekst (introen til eventgeneratoren)
export default function Dropdown({
  label,
  muligheder,
  vaerdi,
  pladsholder,
  onChange,
  svaevende = false,
  lys = false,
}) {
  const id = useId(); // Unikt id, så der kan være flere dropdowns på samme side
  const boksRef = useRef(null);
  const knapRef = useRef(null);
  const listeRef = useRef(null);
  const [erAaben, setErAaben] = useState(false);
  const [aktiv, setAktiv] = useState(0); // Nummeret på det valg, tastaturet er på

  const valgtNr = muligheder.findIndex((m) => m.vaerdi === vaerdi);
  const sidste = muligheder.length - 1;

  const luk = useCallback(() => setErAaben(false), []);
  useKlikUdenfor(boksRef, erAaben, luk);

  // Hele listen skal kunne ses, når den åbner
  useEffect(() => {
    if (erAaben) listeRef.current?.scrollIntoView({ block: "nearest" });
  }, [erAaben]);

  // Scroller til det valg, tastaturet er på
  useEffect(() => {
    if (erAaben) listeRef.current?.children[aktiv]?.scrollIntoView({ block: "nearest" });
  }, [erAaben, aktiv]);

  function aabn() {
    setAktiv(Math.max(valgtNr, 0)); // Start på det valgte – ellers på det første
    setErAaben(true);
  }

  function klikKnap() {
    knapRef.current.focus(); // Safari giver ikke selv knappen fokus ved klik
    if (erAaben) luk();
    else aabn();
  }

  function vaelg(nr) {
    onChange(muligheder[nr].vaerdi);
    luk();
  }

  // Skriver man et bogstav, hopper man til næste valg, der starter med det
  function findBogstav(bogstav) {
    const start = erAaben ? aktiv : valgtNr;
    for (let i = 1; i <= muligheder.length; i++) {
      const nr = (start + i) % muligheder.length;
      if (muligheder[nr].tekst.toLowerCase().startsWith(bogstav.toLowerCase())) return nr;
    }
    return -1;
  }

  function vedTast(e) {
    if (e.key === "Tab") {
      luk();
      return;
    }

    if (e.key === "Escape") {
      if (!erAaben) return;
      e.stopPropagation(); // Lukker kun listen og ikke hele filterpanelet
      luk();
      return;
    }

    if (!erAaben && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault(); // Siden må ikke scrolle
      aabn();
      return;
    }

    // Hvor hver tast flytter hen. Math.min og Math.max holder os inden for listen
    const flyt = {
      ArrowDown: Math.min(aktiv + 1, sidste),
      ArrowUp: Math.max(aktiv - 1, 0),
      Home: 0,
      End: sidste,
    };

    if (erAaben && e.key in flyt) {
      e.preventDefault();
      setAktiv(flyt[e.key]);
    } else if (erAaben && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      vaelg(aktiv);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const nr = findBogstav(e.key);
      if (nr === -1) return;
      setAktiv(nr);
      setErAaben(true);
    }
  }

  return (
    <div className={styles.boks} ref={boksRef}>
      <button
        ref={knapRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={erAaben}
        aria-controls={`${id}-liste`}
        aria-activedescendant={erAaben ? `${id}-${aktiv}` : undefined}
        className={`${styles.knap} ${lys ? styles.lys : ""} ${
          erAaben || valgtNr !== -1 ? styles.aktivKnap : ""
        }`}
        onClick={klikKnap}
        onKeyDown={vedTast}
      >
        <span className={styles.tekst}>{muligheder[valgtNr]?.tekst ?? pladsholder}</span>
        <Image
          src={lys ? "/assets/icons/pil-ned-moerk.svg" : "/assets/icons/pil-ned.svg"}
          alt=""
          width={lys ? 32 : 24}
          height={lys ? 32 : 24}
          className={`${styles.pil} ${erAaben ? styles.pilOp : ""}`}
        />
      </button>

      {/* Listen er altid i HTML'en, så aria-controls peger på noget. hidden skjuler den */}
      <ul
        id={`${id}-liste`}
        ref={listeRef}
        role="listbox"
        aria-label={label}
        hidden={!erAaben}
        className={`${styles.liste} ${svaevende ? styles.svaevende : ""}`}
        onMouseDown={(e) => e.preventDefault()} // Knappen beholder fokus, når man klikker i listen
      >
        {muligheder.map((m, nr) => (
          <li
            key={m.vaerdi}
            id={`${id}-${nr}`}
            role="option"
            aria-selected={nr === valgtNr}
            className={`${styles.valg} ${nr === aktiv ? styles.aktivtValg : ""} ${
              nr === valgtNr ? styles.valgt : ""
            }`}
            onClick={() => vaelg(nr)}
            onMouseMove={() => setAktiv(nr)}
          >
            {m.tekst}
          </li>
        ))}
      </ul>
    </div>
  );
}
