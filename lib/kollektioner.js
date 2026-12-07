import { danskDag, iDag, ugedag } from "./dato";

// Kollektioner = håndplukkede samlinger af events til en anledning (Figma: "Kategori (sæson/kollektioner)").
// slug bruges i URL'en: /kollektion/juletid
// undertitel og beskrivelse står i heroen, kortTekst står på de små kort.
// forsideTekst (valgfri) er en længere tekst til kortene på forsiden.
// eventIds er id'erne fra Supabase-tabellen "event". Uden eventIds vælger filtrer() selv eventene
export const kollektioner = [
  {
    slug: "juletid",
    titel: "Juletid",
    undertitel: "Julestemning, der samler jer",
    beskrivelse: "Julekoncerter, juleshows, juleballet og julerevy",
    kortTekst: "Julestemning, der samler jer",
    billede: "/assets/images/kollektioner/juletid.jpg",
    eventIds: [1, 4, 9],
  },
  {
    slug: "date-night",
    titel: "Perfekt til date night",
    undertitel: "Aftener, I husker",
    beskrivelse: "Intime koncerter, dinnershows, comedy, teater og ballet",
    kortTekst: "Oplevelser for to",
    billede: "/assets/images/kollektioner/date-night.jpg",
    eventIds: [8, 10, 6, 4],
  },
  {
    slug: "gaver",
    titel: "Gaver, de husker",
    undertitel: "Til en, der har alt – undtagen et minde med dig",
    beskrivelse: "Billetter til shows, koncerter og oplevelser, de kan glæde sig til",
    kortTekst: "Til en, der har alt",
    forsideTekst: "Til en, der har alt – undtagen et minde med dig",
    billede: "/assets/images/kollektioner/gaver.jpg",
    eventIds: [4, 1, 8, 10, 11, 9, 6, 12],
  },
  {
    slug: "for-store-og-smaa",
    titel: "For store og små",
    undertitel: "Hele familien med",
    beskrivelse: "Familieshows, juleballet, musicals og koncerter for alle aldre",
    kortTekst: "Hele familien med",
    billede: "/assets/images/kollektioner/for-store-og-smaa.jpg",
    eventIds: [4, 1, 11, 9],
  },
  {
    slug: "ud-med-vennerne",
    titel: "Ud med vennerne",
    undertitel: "Fest og fællesskab",
    beskrivelse: "Fester, festivaler, stand-up og koncerter, I tager med hele flokken",
    kortTekst: "Fest og fællesskab",
    billede: "/assets/images/kollektioner/ud-med-vennerne.jpg",
    eventIds: [5, 3, 7, 2, 12, 11, 9, 6],
  },
  {
    slug: "syng-med",
    titel: "Syng med",
    undertitel: "Musik, der får hele salen til at synge",
    beskrivelse: "Koncerter og tributeshows med sange, alle kan med",
    kortTekst: "Musik, der får salen til at synge",
    forsideTekst: "Når hele salen synger",
    billede: "/assets/images/kollektioner/syng-med.jpg",
    eventIds: [11, 1, 6, 7, 3, 2, 12, 5],
  },
  {
    slug: "sker-i-weekenden",
    titel: "Sker i weekenden",
    undertitel: "Planer fra fredag til søndag",
    beskrivelse: "Koncerter, shows og oplevelser fra fredag til søndag",
    kortTekst: "Planer fra fredag til søndag",
    forsideTekst: "Fra fredag til søndag",
    billede: "/assets/images/kollektioner/sker-i-weekenden.jpg",
    // Ingen faste events: alt, der har en kommende dato fredag, lørdag eller søndag
    filtrer: (event) => {
      const datoer = event.event_dato?.length ? event.event_dato : [event];
      return datoer.some((d) => {
        const dag = danskDag(d.starts_at);
        return dag >= iDag() && ugedag(dag) >= 4; // 4 = fredag, 5 = lørdag, 6 = søndag
      });
    },
  },
];

export function findKollektion(slug) {
  return kollektioner.find((k) => k.slug === slug);
}

export function kollektionUrl(slug) {
  return `/kollektion/${slug}`;
}
