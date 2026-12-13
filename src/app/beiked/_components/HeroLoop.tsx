"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hero background: a 15 s seamless product loop (cut from Beiked's own
 * footage). Two encodes — 16:9 for desktop, 9:16 for phones — picked by
 * viewport, so a phone never downloads the desktop file.
 *
 * The <video> ships with only a poster; the source is attached on the client.
 * No source is attached when `still` is set (pre-launch backdrop), when the
 * visitor prefers reduced motion, or when Save-Data is on: the poster stays.
 */
const MOBILE_QUERY = "(max-width: 900px)";
const FILES = {
  desktop: { src: "/beiked/hero-loop-desktop.mp4", poster: "/beiked/hero-loop-desktop.jpg" },
  mobile: { src: "/beiked/hero-loop-mobile.mp4", poster: "/beiked/hero-loop-mobile.jpg" },
} as const;

type Conn = { saveData?: boolean };

export function HeroLoop({ still = false }: { still?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<"desktop" | "mobile">("desktop");
  const [motionOk, setMotionOk] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: Conn }).connection?.saveData === true;
    const pick = () => setVariant(mq.matches ? "mobile" : "desktop");
    pick();
    setMotionOk(!still && !reduce && !saveData);
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, [still]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !motionOk) return;
    v.muted = true;
    v.src = FILES[variant].src;
    if (!paused) v.play().catch(() => setPaused(true));
    // `paused` is read once per source swap on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, motionOk]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <>
      <video
        ref={ref}
        className="bk-hero__video"
        poster={FILES[variant].poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
      {motionOk && (
        <button
          type="button"
          className="bk-hero__vidctl"
          onClick={toggle}
          aria-label={paused ? "Reproducir el video de fondo" : "Pausar el video de fondo"}
        >
          {paused ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            </svg>
          )}
        </button>
      )}
    </>
  );
}
