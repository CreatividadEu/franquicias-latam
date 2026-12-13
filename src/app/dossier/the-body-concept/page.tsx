import type { Metadata } from "next";
import localFont from "next/font/local";
import { TheBodyConceptDossier } from "@/components/dossier/TheBodyConceptDossier";

// Montserrat hace de Gotham (titulares en caja alta del dossier de la marca);
// Quicksand replica la sans redondeada del cuerpo de texto.
const montserrat = localFont({
  src: "../../../fonts/montserrat/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-mont",
  display: "swap",
});

const quicksand = localFont({
  src: "../../../fonts/quicksand/quicksand-latin-wght-normal.woff2",
  weight: "300 700",
  style: "normal",
  variable: "--font-quick",
  display: "swap",
});

// Link abierto por decisión del cliente: sin llaves ni invitaciones. La página
// sigue sin indexarse — es una propuesta comercial, no contenido público.
export const metadata: Metadata = {
  title: "El Motor Financiero — The Body Concept · Confidencial",
  robots: { index: false, follow: false, nocache: true },
};

// Vencimiento de la ventana de pago inicial (7 días desde la emisión de la
// propuesta, 18 de julio de 2026 → 25 de julio, 23:59 Madrid). Al vencer, la
// barra de countdown se cierra pero la página sigue accesible.
const PAYMENT_WINDOW_DEADLINE = "2026-07-25T21:59:00Z";

export default function TheBodyConceptDossierPage() {
  return (
    <div className={`${montserrat.variable} ${quicksand.variable}`}>
      <TheBodyConceptDossier deadlineIso={PAYMENT_WINDOW_DEADLINE} />
    </div>
  );
}
