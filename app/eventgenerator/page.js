"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useHent } from "@/lib/useHent";
import { supabase } from "@/lib/supabase";
import { erGyldigDag } from "@/lib/dato";
import { filtrerOgSorter, gyldigSortering, lavByer } from "@/lib/eventFiltre";
import { kategoriInfo } from "@/lib/kategorier";
import { koenNavn, ALDER_MIN, ALDER_MAX } from "@/lib/maalgruppe";
import StjerneBaggrund from "@/app/components/StjerneBaggrund";
import GeneratorIntro from "@/app/components/GeneratorIntro";
import EventCard from "@/app/components/EventCard";
import GeneratorTopbar from "@/app/components/GeneratorTopbar";
import GeneratorIngenResultater from "@/app/components/GeneratorIngenResultater";
import FilterLinje from "@/app/components/FilterLinje";
import FilterMaerker from "@/app/components/FilterMaerker";
import SorterVaelger from "@/app/components/SorterVaelger";
import KollektionRaekke from "@/app/components/KollektionRaekke";
import styles from "./page.module.css";

const STI = "/eventgenerator";

// Valgene i filterpanelet: [{ vaerdi: "musik", tekst: "Musik" }, ...]
const kategoriMuligheder = Object.entries(kategoriInfo).map(([vaerdi, info]) => ({
  vaerdi,
  tekst: info.titel,
}));

// Læser URL'en og viser enten introen eller resultaterne
function GeneratorIndhold() {
  const { alder, koen, kategori, genre, pris, dato, by, sort } = Object.fromEntries(
    useSearchParams(),
  );
  const alderTal = parseInt(alder); // "25" → 25

  // Uden køn i URL'en → vis introen. Introen sender altid koen=alle med
  if (!koenNavn(koen)) {
    return (
      <div className={styles.formularBoks}>
        <GeneratorIntro />
      </div>
    );
  }

  return (
    <GeneratorResultater
      // Alder er valgfri: introen spørger ikke om den, men topbaren kan sætte den
      alderTal={alderTal >= ALDER_MIN && alderTal <= ALDER_MAX ? alderTal : undefined}
      koen={koen}
      kategori={kategori}
      genre={genre}
      pris={pris}
      dato={erGyldigDag(dato) ? dato : undefined}
      by={by}
      sort={sort}
    />
  );
}

function GeneratorResultater({ alderTal, koen, kategori, genre, pris, dato, by, sort }) {
  // Ukendte værdier i URL'en ignoreres, fx ?kategori=hest
  const gyldigKategori = kategoriMuligheder.some((m) => m.vaerdi === kategori)
    ? kategori
    : undefined;
  const gyldigSort = gyldigSortering(sort);

  // Alt fra URL'en samlet, så komponenterne kan bygge nye URL'er uden at miste noget
  const filtre = {
    alder: alderTal,
    koen,
    kategori: gyldigKategori,
    genre,
    pris,
    dato,
    by,
    sort: gyldigSort,
  };

  const svar = useHent(async () => {
    // Alle byer til dropdownen i filterpanelet
    const { data: byData } = await supabase.from("event").select("by");
    const byer = lavByer(byData);

    let query = supabase
      .from("event")
      .select(
        "id, titel, card_image_url, kategori, spillested, by, starts_at, pris_fra, ekstra_datoer, event_dato(starts_at)",
      );

    // Er der valgt en alder: kun events, hvor alderen ligger mellem alder_min og alder_max
    if (alderTal) query = query.lte("alder_min", alderTal).gte("alder_max", alderTal);

    // Har man valgt Kvinde eller Mand: vis det køn + events til alle
    if (koen !== "alle") {
      query = query.in("koen", [koen, "alle"]);
    }

    // Filtrene tilføjes kun, hvis de er valgt
    if (gyldigKategori) query = query.eq("kategori", gyldigKategori);
    if (genre) query = query.eq("genre", genre);

    // "300-500" → minPris 300 og maxPris 500
    if (pris) {
      const [minPris, maxPris] = pris.split("-").map((tal) => parseInt(tal));
      if (minPris >= 0) query = query.gte("pris_fra", minPris);
      if (maxPris >= 0) query = query.lte("pris_fra", maxPris);
    }

    const { data, error } = await query;
    return { byer, data, error };
    // Dato, by og sortering sker i browseren, så de henter ikke data igen
  }, JSON.stringify({ alderTal, koen, gyldigKategori, genre, pris }));

  if (!svar) return null;
  const { byer = [], data, error } = svar;
  const events = filtrerOgSorter(data ?? [], { dato, by, sort: gyldigSort });
  const harFiltre = Boolean(gyldigKategori || genre || pris || dato || by);

  return (
    <>
      <GeneratorTopbar
        alder={alderTal}
        koen={koen}
        filtre={filtre}
        maerker={
          <FilterMaerker
            sti={STI}
            filtre={filtre}
            felt="kategori"
            muligheder={kategoriMuligheder}
          />
        }
      />

      {/* Genveje til kollektionerne (Figma: "Udforsk efter anledning") */}
      <section className={styles.inspiration} aria-labelledby="inspiration">
        <div className={styles.inspirationOverskrift}>
          <h2 id="inspiration">Mangler du inspiration?</h2>
          <p>Vælg en anledning, hvis du vil – eller se alle forslag herunder</p>
        </div>
        <KollektionRaekke />
      </section>

      <div className={styles.indhold}>
        <div className={styles.vaerktoejer}>
          <FilterLinje
            sti={STI}
            filtre={filtre}
            felt="kategori"
            muligheder={kategoriMuligheder}
            byer={byer}
          />
          <SorterVaelger sti={STI} filtre={filtre} />
        </div>

        {error && <p>Noget gik galt. Prøv igen senere.</p>}

        {/* Filtre valgt, men ingen events → Freias boks med "Ryd alle filtre" */}
        {!error && events.length === 0 && harFiltre && (
          <div className={styles.ingenResultater}>
            <GeneratorIngenResultater alder={alderTal} koen={koen} sort={gyldigSort} />
          </div>
        )}

        {/* Ingen filtre at rydde, så her er der ingen knap */}
        {!error && events.length === 0 && !harFiltre && (
          <div className={styles.ingenResultater}>
            <div className={styles.ingenBoks}>
              <h2>Vi fandt ingen forslag ud fra dine valg</h2>
              <p>Prøv at ændre alderen eller vælge &quot;Alle&quot; – så kan vi vise dig flere oplevelser</p>
            </div>
          </div>
        )}

        {!error && events.length > 0 && (
          <ul className={styles.grid}>
            {events.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default function EventgeneratorPage() {
  return (
    <main className={styles.side}>
      <StjerneBaggrund />
      {/* useSearchParams kræver Suspense ved statisk build */}
      <Suspense fallback={null}>
        <GeneratorIndhold />
      </Suspense>
    </main>
  );
}
