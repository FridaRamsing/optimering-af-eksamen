"use client"; // Henter fra Supabase og læser URL'en i browseren, fordi GitHub Pages ikke har en server
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useHent } from "@/lib/useHent";

// Baggrundsbilledet i køen: eventets hero-billede.
// Eventet står i URL'en fra datovælgeren, fx /koe?event=8&dato=1
export default function KoeBaggrund({ className }) {
  const eventId = useSearchParams().get("event");

  // Læser kun hero-billedet – køen ændrer intet i databasen
  const svar = useHent(
    () =>
      eventId
        ? supabase.from("event").select("hero_image_url").eq("id", eventId).maybeSingle()
        : { data: null },
    eventId,
  );

  // Mens der hentes, eller hvis eventet mangler, ses kun den mørke baggrund
  const billede = svar?.data?.hero_image_url;
  if (!billede) return null;

  return <Image src={billede} alt="" fill preload sizes="100vw" className={className} />;
}
