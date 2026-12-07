"use client"; // Skal køre i browseren, fordi den husker valg og reagerer på klik

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Skyder from "./Skyder";
import Dropdown from "./Dropdown";
import KalenderFelt from "./KalenderFelt";
import { supabase } from "@/lib/supabase";
import { useHent } from "@/lib/useHent";
import { kategoriInfo } from "@/lib/kategorier";
import { genreNavn } from "@/lib/genre";
import { lavByer } from "@/lib/eventFiltre";
import { lavUrl } from "@/lib/filterUrl";
import { kr, PRIS_MAX } from "@/lib/pris";
import styles from "./GeneratorIntro.module.css";

const BUDGET_MIN = 100;
const BUDGET_START = 500; // Startværdien fra Figma
const ANTAL_SYNLIGE = 6; // Så mange interesser vises, før man trykker "Se mere"

// koen=alle fortæller page.js, at resultaterne skal vises (alle køn, alle aldre)
const ALLE_EVENTS = lavUrl("/eventgenerator", { koen: "alle" });

// Kategorierne står altid først. { id: "kategori:musik", felt: "kategori", vaerdi: "musik", tekst: "Musik" }
const kategoriInteresser = Object.entries(kategoriInfo).map(([vaerdi, info]) => ({
  id: `kategori:${vaerdi}`,
  felt: "kategori",
  vaerdi,
  tekst: info.titel,
}));

// Introen fra Figma: budget, interesser, placering og dato → "Vis forslag"
export default function GeneratorIntro() {
  const router = useRouter();

  const [budget, setBudget] = useState(BUDGET_START);
  const [interesse, setInteresse] = useState(null); // null = intet valgt, "alle" = Alle
  const [visAlle, setVisAlle] = useState(false); // Er "Se mere" foldet ud?
  const [by, setBy] = useState(null);
  const [dato, setDato] = useState("");

  // Byer og genrer, der faktisk findes events i
  const svar = useHent(async () => {
    const { data } = await supabase.from("event").select("by, genre");
    return {
      byer: lavByer(data),
      genrer: [...new Set(data?.map((e) => e.genre).filter(Boolean))],
    };
  }, "intro");

  const byMuligheder = (svar?.byer ?? []).map((navn) => ({ vaerdi: navn, tekst: navn }));
  const interesser = [
    { id: "alle", tekst: "Alle" },
    ...kategoriInteresser,
    ...(svar?.genrer ?? []).map((genre) => ({
      id: `genre:${genre}`,
      felt: "genre",
      vaerdi: genre,
      tekst: genreNavn(genre),
    })),
  ];
  const skjulte = interesser.length - ANTAL_SYNLIGE;
  const synlige = visAlle ? interesser : interesser.slice(0, ANTAL_SYNLIGE);
  const budgetTekst = budget === PRIS_MAX ? `${kr(PRIS_MAX)}+ kr.` : `${kr(budget)} kr.`;

  // Kører, når man trykker "Vis forslag"
  function send(e) {
    e.preventDefault(); // Stopper browseren i at genindlæse siden
    const valgt = interesser.find((i) => i.id === interesse);

    // Fx /eventgenerator?koen=alle&pris=0-500&kategori=musik&by=Aarhus
    router.push(
      lavUrl("/eventgenerator", {
        koen: "alle",
        // Helt til højre = ingen øvre grænse
        pris: budget < PRIS_MAX ? `0-${budget}` : undefined,
        [valgt?.felt ?? "kategori"]: valgt?.vaerdi,
        by,
        dato,
      }),
    );
  }

  return (
    <form className={styles.kort} onSubmit={send}>
      <div className={styles.intro}>
        <h1 className={styles.titel}>Find en oplevelse</h1>
        <p className={styles.tekst}>
          Få idéer til oplevelser, selvom du ikke ved, hvad du leder efter.
        </p>
      </div>

      <div className={styles.valg}>
        <div className={styles.budget}>
          <label htmlFor="budget" className={styles.label}>
            Budget pr. person: {budgetTekst}
          </label>
          <Skyder
            id="budget"
            vaerdi={budget}
            min={BUDGET_MIN}
            max={PRIS_MAX}
            trin={50}
            tekst={budgetTekst}
            onChange={setBudget}
          />
          <div className={styles.graenser} aria-hidden="true">
            <span>{kr(BUDGET_MIN)} kr.</span>
            <span>{kr(PRIS_MAX)} kr.</span>
          </div>
        </div>

        <div className={styles.felt} role="group" aria-labelledby="interesser-label">
          <p id="interesser-label" className={styles.label}>Interesser</p>

          <div className={styles.interesser}>
            <ul className={styles.piller}>
              {synlige.map((i) => (
                <li key={i.id}>
                  <button
                    type="button"
                    aria-pressed={interesse === i.id}
                    onClick={() => setInteresse(interesse === i.id ? null : i.id)}
                    className={`${styles.pille} ${interesse === i.id ? styles.valgt : ""}`}
                  >
                    {i.tekst}
                  </button>
                </li>
              ))}
            </ul>

            {skjulte > 0 && (
              <button
                type="button"
                aria-expanded={visAlle}
                className={styles.seMere}
                onClick={() => setVisAlle(!visAlle)}
              >
                <span>{visAlle ? "Se færre" : `Se +${skjulte} mere`}</span>
                <Image
                  src="/assets/icons/pil-ned.svg"
                  alt=""
                  width={32}
                  height={32}
                  className={visAlle ? styles.pilOp : ""}
                />
              </button>
            )}
          </div>
        </div>

        <div className={styles.felt}>
          <p className={styles.label} aria-hidden="true">Placering</p>
          <Dropdown
            label="Placering"
            muligheder={byMuligheder}
            vaerdi={by}
            pladsholder="Vælg by eller område"
            onChange={setBy}
            svaevende
            lys
          />
        </div>

        <div className={styles.felt}>
          <p className={styles.label} aria-hidden="true">Ønsket dato eller periode</p>
          <KalenderFelt vaerdi={dato} onChange={setDato} lys />
        </div>
      </div>

      <div className={styles.bund}>
        <p className={styles.note}>Du kan altid tilpasse dine filtre bagefter</p>
        <button type="submit" className={styles.knap}>
          Vis forslag
        </button>
        <Link href={ALLE_EVENTS} className={styles.spring}>
          Spring over og se alle events
        </Link>
      </div>
    </form>
  );
}
