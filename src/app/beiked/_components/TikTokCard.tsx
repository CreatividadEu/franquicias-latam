"use client";

import Image from "next/image";
import { useState } from "react";
import { track } from "./track";

const STICKER: Record<string, { src: string; w: number; h: number }> = {
  rubine: { src: "/beiked/il-wow-white.png", w: 640, h: 645 },
  yellow: { src: "/beiked/stk-prueba-calidad.png", w: 560, h: 322 },
  pink: { src: "/beiked/il-hand-rubine.png", w: 520, h: 526 },
  ink: { src: "/beiked/il-cookie-yellow.png", w: 520, h: 520 },
};

/**
 * TikTok video card with a click-to-play facade. Until the visitor taps play
 * we render a branded poster (no third-party request, no cookies); on tap it
 * swaps in TikTok's embed player for that video.
 */
export function TikTokCard({
  id,
  kicker,
  title,
  tone,
  handle,
}: {
  id: string;
  kicker: string;
  title: string;
  tone: "rubine" | "yellow" | "pink" | "ink";
  handle: string;
}) {
  const [playing, setPlaying] = useState(false);
  const art = STICKER[tone];
  const permalink = `https://www.tiktok.com/@${handle}/video/${id}`;

  return (
    <article className={`bk-tt bk-tt--${tone}`}>
      <div className="bk-tt__media">
        {playing ? (
          <iframe
            src={`https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0&music_info=0&description=0`}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="bk-tt__poster"
            aria-label={`Reproducir en TikTok: ${title}`}
            onClick={() => {
              setPlaying(true);
              track("video_play", { video: id });
            }}
          >
            <span className="bk-tt__handle">@{handle}</span>
            <Image src={art.src} alt="" aria-hidden width={art.w} height={art.h} className="bk-tt__art" />
            <span className="bk-tt__play" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="bk-tt__meta">
        <span className="bk-tt__kicker">{kicker}</span>
        <h3 className="bk-tt__title">{title}</h3>
        <a className="bk-tt__link" href={permalink} target="_blank" rel="noopener noreferrer">
          Ver en TikTok ↗
        </a>
      </div>
    </article>
  );
}
