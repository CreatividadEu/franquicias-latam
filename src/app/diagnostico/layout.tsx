import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './diagnostico.css';

const bricolage = localFont({
  src: '../../fonts/bricolage-grotesque/bricolage-grotesque-latin-wght-normal.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-bricolage',
  display: 'swap',
});

const jetbrains = localFont({
  src: '../../fonts/jetbrains-mono/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  style: 'normal',
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Diagnóstico de Negocio · Franquicias LATAM',
  description:
    '6 preguntas. 3 minutos. Un camino claro hacia el crecimiento de tu empresa.',
};

export default function DiagnosticoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${bricolage.variable} ${jetbrains.variable}`}>
      {children}
    </div>
  );
}
