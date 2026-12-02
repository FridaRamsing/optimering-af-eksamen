"use client";
import { useEffect } from "react";

// Kalder luk, når man klikker uden for elementet. Lytter kun, mens noget er åbent
export function useKlikUdenfor(ref, erAaben, luk) {
  useEffect(() => {
    if (!erAaben) return;

    function vedKlik(e) {
      if (!ref.current?.contains(e.target)) luk();
    }

    // pointerdown virker med både mus, finger og pen
    document.addEventListener("pointerdown", vedKlik);
    return () => document.removeEventListener("pointerdown", vedKlik);
  }, [ref, erAaben, luk]);
}
