"use client";
import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useHent } from "@/lib/useHent";
import { findKollektion, kollektionUrl } from "@/lib/kollektioner";
import { kategoriInfo } from "@/lib/kategorier";
import { erGyldigDag } from "@/lib/dato";
import { filtrerOgSorter, gyldigSortering, lavByer } from "@/lib/eventFiltre";
import EventCard from "@/app/components/EventCard";
import KollektionHero from "@/app/components/KollektionHero";
import KollektionRaekke from "@/app/components/KollektionRaekke";
import FilterLinje from "@/app/components/FilterLinje";
import SorterVaelger from "@/app/components/SorterVaelger";
import SektionOverskrift from "@/app/components/SektionOverskrift";
import KategoriLoading from "@/app/components/KategoriLoading";
import styles from "./page.module.css";

// Valgene i filterpanelet: [{ vaerdi: "musik", tekst: "Musik" }, ...]
const kategoriMuligheder = Object.entries(kategoriInfo).map(([vaerdi, info]) => ({
  vaerdi,
  tekst: info.titel,
}));

// "300-500" → kun events fra 300 til 500 kr. "1000-" har ingen øvre grænse
function erIPrisspaend(event, pris) {
  if (!pris) return true;
  const [minPris, maxPris] = pris.split("-").map((tal) => parseInt(tal));
  if (minPris >= 0 && event.pris_fra < minPris) return false;
  if (maxPris >= 0 && event.pris_fra > maxPris) return false;
  return true;
}

export default function KollektionIndhold() {
  const { slug } = useParams();
  const kollektion = findKollektion(slug);
  const sti = kollektionUrl(slug);

  // Filtre fra URL'en, fx ?kategori=musik&pris=300-500&dato=2027-01-01&by=Herning&sort=alfabet
  const { kategori, pris, by, ...resten } = Object.fromEntries(useSearchParams());
  const dato = erGyldigDag(resten.dato) ? resten.dato : undefined;
  const sort = gyldigSortering(resten.sort);
  const gyldigKategori = kategoriInfo[kategori] ? kategori : undefined;
  const filtre = { kategori: gyldigKategori, pris, dato, by, sort };

  // Kollektionerne er små, så vi henter alle deres events én gang og filtrerer i browseren
  const svar = useHent(async () => {
    if (!kollektion) return null;

    let query = supabase
      .from("event")
      .select(
        "id, titel, card_image_url, kategori, spillested, by, starts_at, pris_fra, ekstra_datoer, event_dato(starts_at)",
      );
    if (kollektion.eventIds) query = query.in("id", kollektion.eventIds);

    const { data, error } = await query;
    return { data: kollektion.filtrer ? data?.filter(kollektion.filtrer) : data, error };
  }, slug);

  if (!kollektion) {
    notFound();
  }

  return (
    <>
      <KollektionHero kollektion={kollektion} />

      <div className={styles.indhold}>
        {!svar ? (
          <KategoriLoading />
        ) : (
          <KollektionEvents svar={svar} sti={sti} filtre={filtre} />
        )}
      </div>

      <section className={styles.andre} aria-labelledby="andre-anledninger">
        <SektionOverskrift id="andre-anledninger">Andre anledninger</SektionOverskrift>
        <KollektionRaekke undtagen={slug} />
      </section>
    </>
  );
}

function KollektionEvents({ svar, sti, filtre }) {
  const { data, error } = svar;
  const alle = data ?? [];

  const events = filtrerOgSorter(
    alle
      .filter((event) => !filtre.kategori || event.kategori === filtre.kategori)
      .filter((event) => erIPrisspaend(event, filtre.pris)),
    filtre,
  );

  // Kun de kategorier og byer, der faktisk findes i kollektionen
  const muligheder = kategoriMuligheder.filter((m) =>
    alle.some((event) => event.kategori === m.vaerdi),
  );
  const byer = lavByer(alle);
  const harFiltre = Boolean(filtre.kategori || filtre.pris || filtre.dato || filtre.by);

  return (
    <>
      <div className={styles.vaerktoejer}>
        <FilterLinje sti={sti} filtre={filtre} felt="kategori" muligheder={muligheder} byer={byer} />
        <SorterVaelger sti={sti} filtre={filtre} />
      </div>

      {error && <p>Noget gik galt. Prøv igen senere.</p>}

      {!error && events.length === 0 && (
        <div className={styles.ingenResultater}>
          <div className={styles.ingenBoks}>
            <h2>
              {harFiltre
                ? "Ingen events passer til dine filtre"
                : "Der er ingen events i denne kollektion lige nu"}
            </h2>
            {harFiltre ? (
              <Link href={sti} scroll={false} className={styles.knap}>
                Ryd alle filtre
              </Link>
            ) : (
              <p>Kig forbi igen snart – eller find inspiration i en af de andre anledninger herunder.</p>
            )}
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
    </>
  );
}
