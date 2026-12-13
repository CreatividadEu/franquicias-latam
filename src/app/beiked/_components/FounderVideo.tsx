"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Props = {
  video: { src: string; width: number; height: number; label: string };
  poster: { src: string; alt: string; width: number; height: number };
};

/**
 * Founder reel in the 9:16 frame. Beiked's photo is the cover; nothing is
 * downloaded until the visitor taps play (preload="none"), then the video
 * plays inline with sound and native controls. When it ends, the cover and
 * play button come back.
 */
export function FounderVideo({ video, poster }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");

  const start = () => {
    const v = ref.current;
    if (!v) return;
    setState("loading");
    v.muted = false;
    const p = v.play();
    if (p) p.catch(() => setState("idle"));
  };

  return (
    <div className={`bk-fvid${state === "loading" ? " is-loading" : ""}${state === "playing" ? " is-playing" : ""}`}>
      <video
        ref={ref}
        className="bk-fvid__video"
        src={video.src}
        width={video.width}
        height={video.height}
        preload="none"
        playsInline
        controls={state === "playing"}
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        onPlaying={() => setState("playing")}
        onEnded={() => setState("idle")}
        aria-label={video.label}
      />
      {state !== "playing" ? (
        <button type="button" className="bk-fvid__cover" onClick={start} aria-label={`Reproducir: ${video.label}`}>
          <Image
            src={poster.src}
            alt={poster.alt}
            width={poster.width}
            height={poster.height}
            quality={90}
            sizes="(max-width: 900px) 360px, 420px"
          />
          <span className="bk-fvid__play" aria-hidden>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
          </span>
        </button>
      ) : null}
    </div>
  );
}
