import { danskDag } from "./dato";

// Valgene i "Sortér efter". vaerdi står i URL'en, og tekst vises på siden
export const SORTERINGER = [
  { vaerdi: "alfabet", tekst: "Alfabet (A-Å)" },
  { vaerdi: "alfabet-omvendt", tekst: "Alfabet (Å-A)" },
  { vaerdi: "dato", tekst: "Dato (tidligste)" },
  { vaerdi: "pris-lav", tekst: "Pris (laveste)" },
  { vaerdi: "pris-hoej", tekst: "Pris (højeste)" },
];

// Ukendte værdier fra URL'en ignoreres
export function gyldigSortering(sort) {
  return SORTERINGER.some((s) => s.vaerdi === sort) ? sort : undefined;
}

// Fjerner bydelen: "Aarhus C" → "Aarhus" og "København V" → "København"
export function byNavn(by) {
  return by?.trim().replace(/\s+(C|K|N|S|V|Ø|NV|NØ|SV|SØ)$/, "");
}

// Alle byer én gang i alfabetisk rækkefølge. Set fjerner dubletter.
// Dansk sortering ser "Aa" som "Å" og sætter Aarhus sidst. I Figma står Aarhus først,
// så byer med "Aa" kommer før resten (true tæller som 1 og false som 0)
export function lavByer(raekker) {
  return [...new Set(raekker?.map((r) => byNavn(r.by)).filter(Boolean))].sort(
    (a, b) => b.startsWith("Aa") - a.startsWith("Aa") || a.localeCompare(b, "da"),
  );
}

// Er eventet på den valgte dag? Et event kan have flere datoer i event_dato.
// Har det ingen, bruges eventets egen dato
function erPaaDag(event, dag) {
  const datoer = event.event_dato?.length ? event.event_dato : [event];
  return datoer.some((d) => danskDag(d.starts_at) === dag);
}

// Funktionerne sammenligner to events. Minus betyder, at a skal stå før b.
// localeCompare med "da" sætter Æ, Ø og Å til sidst
const sammenlign = {
  alfabet: (a, b) => a.titel.localeCompare(b.titel, "da"),
  "alfabet-omvendt": (a, b) => b.titel.localeCompare(a.titel, "da"),
  dato: (a, b) => new Date(a.starts_at) - new Date(b.starts_at),
  "pris-lav": (a, b) => a.pris_fra - b.pris_fra,
  "pris-hoej": (a, b) => b.pris_fra - a.pris_fra,
};

// Filtrerer på dag og by og sorterer bagefter. Uden valgt sortering står tidligste dato først.
// filter() laver en ny liste, så sort() ikke ændrer de hentede data
export function filtrerOgSorter(events, { dato, by, sort }) {
  return events
    .filter((event) => !dato || erPaaDag(event, dato))
    .filter((event) => !by || byNavn(event.by) === byNavn(by))
    .sort(sammenlign[sort ?? "dato"]);
}
