import Link from "next/link";
import Image from "next/image";
import { datoTekst } from "@/lib/dato";
import { byNavn } from "@/lib/eventFiltre";
import { genreNavn } from "@/lib/genre";
import { lavUrl } from "@/lib/filterUrl";
import { laesPris, prisTekst } from "@/lib/pris";
import styles from "./FilterLinje.module.css";

// Laver listen over aktive filtre. felt er "genre" på kategorisiden og "kategori" i generatoren
export function aktiveFiltre(filtre, felt, muligheder) {
  const aktive = [];
  const valgt = muligheder.find((m) => m.vaerdi === filtre[felt]);

  if (valgt) aktive.push({ navn: felt, tekst: valgt.tekst });
  // I generatoren kan introen også have valgt en genre (fx "Pop" under Interesser)
  if (felt !== "genre" && filtre.genre) aktive.push({ navn: "genre", tekst: genreNavn(filtre.genre) });
  if (filtre.pris) aktive.push({ navn: "pris", tekst: prisTekst(laesPris(filtre.pris)) });
  if (filtre.dato) aktive.push({ navn: "dato", tekst: datoTekst(filtre.dato) });
  if (filtre.by) aktive.push({ navn: "by", tekst: byNavn(filtre.by) });
  return aktive;
}

// De blå mærker med et kryds. Bruges både i filterlinjen og i den lille topbar
export default function FilterMaerker({ sti, filtre, felt, muligheder }) {
  const aktive = aktiveFiltre(filtre, felt, muligheder);
  if (aktive.length === 0) return null;

  return (
    <ul className={styles.maerker}>
      {aktive.map((filter) => (
        <li key={filter.navn}>
          {/* Fører til samme side, men uden netop dette filter */}
          <Link
            href={lavUrl(sti, { ...filtre, [filter.navn]: undefined })}
            scroll={false}
            className={styles.maerke}
            aria-label={`Fjern filter: ${filter.tekst}`}
          >
            {filter.tekst}
            <Image src="/assets/icons/luk.svg" alt="" width={20} height={20} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
