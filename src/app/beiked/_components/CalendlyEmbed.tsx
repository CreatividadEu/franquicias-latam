/**
 * Calendly inline booking. The iframe is lazy, so the scheduler loads only as
 * the visitor scrolls near it; behind the pre-launch gate (`gated`) nothing
 * third-party is loaded at all, only a placeholder.
 */
export function CalendlyEmbed({ url, gated = false }: { url: string; gated?: boolean }) {
  if (gated) {
    return <div className="bk-cal bk-cal--placeholder" aria-hidden />;
  }
  const params = new URLSearchParams({
    hide_event_type_details: "1",
    hide_landing_page_details: "1",
    hide_gdpr_banner: "1",
    primary_color: "df0351",
    utm_source: "franquiciaslatam",
    utm_campaign: "beiked",
  });
  return (
    <div className="bk-cal">
      <iframe
        src={`${url}?${params.toString()}`}
        title="Agenda una llamada con el equipo de Franquicias LATAM"
        loading="lazy"
      />
    </div>
  );
}
