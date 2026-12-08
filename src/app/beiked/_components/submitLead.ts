import { BEIKED } from "../data";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** At least 7 digits once separators and the country prefix sign are stripped. */
export const isPhone = (value: string) => value.trim().replace(/\D/g, "").length >= 7;

/**
 * The platform's FormLead has no consent columns, so the proof of consent
 * (what was accepted, which wording version, when) travels in the message.
 */
export function consentRecord() {
  return (
    `Consentimiento v${BEIKED.consentVersion} aceptado el ${new Date().toISOString()}: ` +
    "Términos y Condiciones y Política de Privacidad de Franquicias LATAM; " +
    "autorización previa, expresa e informada para el tratamiento de datos personales " +
    "(Ley 1581 de 2012) por Franquicias LATAM y Beiked."
  );
}

/**
 * Posts to the platform's existing lead endpoint, so Beiked leads land in the
 * same FormLead pipeline and sales notification as every other landing.
 */
export async function postLead(payload: Record<string, unknown>) {
  const res = await fetch("/api/leads/form", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      franchiseSlug: BEIKED.slug,
      listingSlug: BEIKED.slug,
      campaign: "beiked-franquicias",
      source: "beiked",
      ...payload,
    }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(
      typeof data?.error === "string" && res.status < 500
        ? data.error
        : "No pudimos guardar tus datos. Inténtalo de nuevo en un momento.",
    );
  }
}
