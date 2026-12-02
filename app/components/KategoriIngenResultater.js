"use client"; // Knappen skal kunne klikkes, og useRouter virker kun i browseren
import { useRouter } from "next/navigation";
import { filterUrl } from "@/lib/filterUrl";
import IngenResultater from "./IngenResultater";

// Freias "ingen resultater"-boks på kategorisiden.
// "Ryd alle filtre" fjerner filtrene, men beholder sorteringen
export default function KategoriIngenResultater({ kategori, sort }) {
  const router = useRouter();

  return (
    <IngenResultater
      onRydFiltre={() => router.push(filterUrl(kategori, { sort }), { scroll: false })}
    />
  );
}
