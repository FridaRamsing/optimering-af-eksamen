// Prisfilteret. I URL'en står prisen som "300-500". "1000-" har ingen øvre grænse

// Står skyderen helt til højre, betyder det "2.000+"
export const PRIS_MAX = 2000;

// 1500 → "1.500"
export function kr(tal) {
  return tal.toLocaleString("da-DK");
}

// "300-600" → [300, 600]. Mangler en grænse, bruges 0 eller PRIS_MAX
export function laesPris(pris) {
  if (!pris) return [0, PRIS_MAX];
  const [min, max] = pris.split("-").map((tal) => parseInt(tal));
  return [min >= 0 ? min : 0, max >= 0 ? max : PRIS_MAX];
}

// Teksten på skyderen og på filtermærket: "Alle priser", "300–500 kr." eller "1.000+ kr."
export function prisTekst([min, max]) {
  if (min === 0 && max === PRIS_MAX) return "Alle priser";
  if (max === PRIS_MAX) return `${kr(min)}+ kr.`;
  return `${kr(min)}–${kr(max)} kr.`;
}
