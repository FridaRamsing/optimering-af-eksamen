"use client"; // onChange og useRouter kræver browseren

import { useRouter } from "next/navigation";
import { lavUrl } from "@/lib/filterUrl";
import { SORTERINGER } from "@/lib/eventFiltre";
import Dropdown from "./Dropdown";
import styles from "./SorterVaelger.module.css";

// Bruges på både kategorisiderne og i eventgeneratoren
export default function SorterVaelger({ sti, filtre }) {
  const router = useRouter();

  // Behold alle andre valg i URL'en, og skift kun "sort"
  function skift(sort) {
    router.push(lavUrl(sti, { ...filtre, sort }), { scroll: false });
  }

  return (
    <div className={styles.boks}>
      <Dropdown
        label="Sortér efter"
        pladsholder="Sortér efter"
        muligheder={SORTERINGER}
        vaerdi={filtre.sort ?? null}
        onChange={skift}
        svaevende
      />
    </div>
  );
}
