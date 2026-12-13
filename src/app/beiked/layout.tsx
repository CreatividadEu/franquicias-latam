import type { Metadata } from "next";
import localFont from "next/font/local";
import { BEIKED } from "./data";
import "./beiked.css";
import { CookieCrunch } from "./_components/CookieCrunch";

// Lexend Deca is Beiked's brand text face (brand manual): paragraphs and UI. Self-hosted variable
// font: one 40 KB file covers every weight, with no build-time network call.
const lexend = localFont({
  src: "./fonts/lexend-deca-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-lexend",
  display: "swap",
});

// Blogh (Eko Bimantara) is Beiked's display face (brand book): headings only.
// File supplied by Beiked (full version). One weight; characters it lacks
// (« » ² arrows) fall back to Lexend Deca glyph by glyph.
const blogh = localFont({
  src: "./fonts/blogh.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-blogh",
  display: "swap",
});

const PRELAUNCH = BEIKED.launch.mode === "prelaunch";

const TITLE = PRELAUNCH
  ? `Franquicia Beiked · Prelanzamiento ${BEIKED.launch.dropLabel} — Franquicias LATAM`
  : "Franquicia Beiked · Las galletas rellenas de Bogotá — Franquicias LATAM";
const DESCRIPTION = PRELAUNCH
  ? `Las galletas rellenas de Bogotá abren su franquicia. Drop público el ${BEIKED.launch.dropLabel}: déjanos tus datos y entérate antes que nadie.`
  : "Un local de 40 m² que hornea en punto, vende gelato artesanal y recibe de la planta Beiked las galletas congeladas listas para hornear y las mezclas de gelato. Conoce el modelo, la inversión y aplica a la franquicia presentada por Franquicias LATAM.";

export const metadata: Metadata = {
  metadataBase: new URL("https://franquiciaslatam.com"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/beiked" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "es_CO",
    siteName: "Franquicias LATAM",
    url: "/beiked",
    images: [{ url: "/beiked/og.jpg", width: 1200, height: 630, alt: "Franquicia Beiked · Franquicias LATAM" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/beiked/og.jpg"],
  },
  icons: { icon: "/beiked/beiked-b-rubine.png" },
  robots: { index: true, follow: true },
};

export default function BeikedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`bk-root ${lexend.variable} ${blogh.variable}`} data-mode={BEIKED.launch.mode}>
      {/* Progressive enhancement: without JS, scroll-reveal content stays visible. */}
      <noscript>
        <style>{`.bk-reveal{opacity:1 !important;transform:none !important}`}</style>
      </noscript>
      {children}
      <CookieCrunch />
    </div>
  );
}
