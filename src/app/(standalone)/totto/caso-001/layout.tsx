import type { ReactNode } from "react";
import localFont from "next/font/local";

// ── Tipografía del Caso 001 ─────────────────────────────────────────────────
// `next/font` descarga las fuentes en tiempo de build y las sirve desde este
// mismo dominio: no hay ninguna llamada a un CDN externo en el navegador, así
// que abrir el microsite no filtra la URL confidencial a terceros.

const display = localFont({
  src: [
    { path: "../../../../fonts/poppins/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../../../fonts/poppins/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../../../fonts/poppins/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../../../fonts/poppins/poppins-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../../../../fonts/poppins/poppins-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-caso-sans",
  display: "swap",
});

const mono = localFont({
  src: "../../../../fonts/jetbrains-mono/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-caso-mono",
  display: "swap",
});

export default function Caso001Layout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <div className={`${display.variable} ${mono.variable}`}>{children}</div>;
}
