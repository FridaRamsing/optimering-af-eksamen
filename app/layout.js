import { Figtree } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

// Figtree-fonten bliver til CSS-variablen --font-figtree
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

// Titel og beskrivelse til browserfanen og søgemaskiner
export const metadata = {
  // template: hver side skriver kun sin egen titel, fx "Betaling" → "Betaling | Ticketmaster eksamen"
  title: {
    default: "Ticketmaster eksamen",
    template: "%s | Ticketmaster eksamen",
  },
  description: "dynamic user interface eksamen",
};

// Rammen om alle sider: children er den side, man står på
export default function RootLayout({ children }) {
  return (
    <html lang="da" className={figtree.variable}>
      <body>
        {/* Første stop med Tab, så tastaturbrugere kan springe menuen over */}
        <a href="#indhold" className="springLink">
          Spring til indhold
        </a>
        <Header />
        {/* tabIndex={-1}: kan få fokus fra linket ovenfor, men er ikke et ekstra stop med Tab */}
        <div id="indhold" tabIndex={-1} className="sideIndhold">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
