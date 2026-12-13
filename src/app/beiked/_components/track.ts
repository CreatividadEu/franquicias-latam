/**
 * Analytics stub — GA4 / Plausible / dataLayer ready.
 * Fires named events; no-ops cleanly when no analytics layer is present.
 */
export type BeikedEvent =
  | "cta_click"
  | "video_play"
  | "form_start"
  | "form_submit_success"
  | "form_submit_error"
  | "prelaunch_start"
  | "prelaunch_signup"
  | "prelaunch_error"
  | "quiz_start"
  | "quiz_answer"
  | "quiz_code_sent"
  | "quiz_verified"
  | "quiz_error"
  | "walkthrough_view"
  | "walkthrough_node"
  | "walkthrough_hotspot"
  | "walkthrough_plan_open"
  | "walkthrough_tour_start";

type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
};

export function track(event: BeikedEvent, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as Win;
  const payload = { campaign: "beiked-franquicias", source: "beiked", ...props };
  try {
    w.dataLayer?.push({ event, ...payload });
    w.gtag?.("event", event, payload);
    w.plausible?.(event, { props: payload });
    if (process.env.NODE_ENV !== "production") {
      console.debug(`[beiked:analytics] ${event}`, payload);
    }
  } catch {
    /* analytics must never break the page */
  }
}
