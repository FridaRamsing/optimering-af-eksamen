import { Suspense } from "react";
import { kollektioner, findKollektion } from "@/lib/kollektioner";
import StjerneBaggrund from "@/app/components/StjerneBaggrund";
import KategoriLoading from "@/app/components/KategoriLoading";
import KollektionIndhold from "./KollektionIndhold";
import styles from "./page.module.css";

// Fortæller Next, hvilke kollektionssider der skal bygges til GitHub Pages
export function generateStaticParams() {
  return kollektioner.map(({ slug }) => ({ slug }));
}

// Sidens titel, fx "Juletid". params er et Promise, så vi bruger await
export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: findKollektion(slug)?.titel ?? "Siden findes ikke" };
}

export default function KollektionPage() {
  return (
    <main className={styles.side}>
      <StjerneBaggrund />
      {/* useSearchParams (filtrene) kræver Suspense ved statisk build */}
      <Suspense fallback={<KategoriLoading />}>
        <KollektionIndhold />
      </Suspense>
    </main>
  );
}
