// Hjælpere til kalenderen og datofilteret.
// En dag skrives som "2026-11-21" – samme format som i URL'en.
// Vi regner i UTC, så skift mellem sommer- og vintertid ikke kan flytte datoen

function tilDato(dag) {
  return new Date(`${dag}T00:00:00Z`); // Z betyder UTC
}

function tilDag(dato) {
  return dato.toISOString().slice(0, 10); // "2026-11-21T00:00:00.000Z" → "2026-11-21"
}

// Hvilken dag er det i Danmark på et bestemt tidspunkt?
// "sv-SE" bruges kun, fordi svensk datoformat er 2026-11-21
export function danskDag(tidspunkt) {
  return new Date(tidspunkt).toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" });
}

export function iDag() {
  return danskDag(new Date());
}

// Tjekker en dato fra URL'en. "hest" og "2026-02-31" er ikke gyldige
export function erGyldigDag(dag) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dag ?? "")) return false;
  const dato = tilDato(dag);
  return !Number.isNaN(dato.getTime()) && tilDag(dato) === dag;
}

// laegDageTil("2026-11-30", 1) → "2026-12-01"
export function laegDageTil(dag, antal) {
  const dato = tilDato(dag);
  dato.setUTCDate(dato.getUTCDate() + antal);
  return tilDag(dato);
}

// laegMaanederTil("2027-01-31", 1) → "2027-02-28" (bliver inden for måneden)
export function laegMaanederTil(dag, antal) {
  const dato = tilDato(dag);
  const dagIMaaneden = dato.getUTCDate();
  dato.setUTCDate(1);
  dato.setUTCMonth(dato.getUTCMonth() + antal);
  // Dag 0 i næste måned er den sidste dag i denne måned
  const sidsteDag = new Date(
    Date.UTC(dato.getUTCFullYear(), dato.getUTCMonth() + 1, 0),
  ).getUTCDate();
  dato.setUTCDate(Math.min(dagIMaaneden, sidsteDag));
  return tilDag(dato);
}

// Mandag = 0, søndag = 6. JavaScript starter selv ugen om søndagen
export function ugedag(dag) {
  return (tilDato(dag).getUTCDay() + 6) % 7;
}

// Månedens uger til kalenderen. Tomme felter er null
export function ugerIMaaned(dag) {
  const maaned = dag.slice(0, 7); // "2026-11-21" → "2026-11"
  const foerste = `${maaned}-01`;
  const felter = Array(ugedag(foerste)).fill(null);

  for (let d = foerste; d.startsWith(maaned); d = laegDageTil(d, 1)) felter.push(d);
  while (felter.length % 7 !== 0) felter.push(null);

  // Deler den lange liste op i uger på 7 dage
  return Array.from({ length: felter.length / 7 }, (_, i) => felter.slice(i * 7, i * 7 + 7));
}

function formater(dag, valg) {
  return tilDato(dag).toLocaleDateString("da-DK", { ...valg, timeZone: "UTC" });
}

// "2026-11-21" → "november 2026"
export function maanedTekst(dag) {
  return formater(dag, { month: "long", year: "numeric" });
}

// "2026-11-21" → "lørdag den 21. november 2026" (læses op af skærmlæsere)
export function langDatoTekst(dag) {
  return formater(dag, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// "2026-11-21" → "Lør. 21. november 2026"
export function datoTekst(dag) {
  const navn = formater(dag, { weekday: "long" }); // "lørdag"
  const kort = navn.charAt(0).toUpperCase() + navn.slice(1, 3); // "Lør"
  return `${kort}. ${formater(dag, { day: "numeric", month: "long", year: "numeric" })}`;
}
