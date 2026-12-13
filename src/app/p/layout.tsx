import type { Viewport } from "next";
import localFont from "next/font/local";
import "./pitch.css";

const poppins = localFont({
  src: [
    { path: "../../fonts/poppins/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/poppins/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/poppins/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/poppins/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../fonts/poppins/poppins-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B0F0A",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function PitchLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-pitch-scope className={poppins.variable}>
      {children}
    </div>
  );
}
