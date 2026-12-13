"use client";

import Image from "next/image";
import { useState } from "react";
import { track } from "./track";

/**
 * YouTube interview with a click-to-play facade: a branded poster until the
 * visitor taps play (no request to YouTube before that), then the
 * privacy-enhanced player.
 */
export function YouTubeCard({
  id,
  kicker,
  title,
  source,
}: {
  id: string;
  kicker: string;
  title: string;
  source: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="bk-yt">
      <div className="bk-yt__media">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="bk-yt__poster"
            aria-label={`Reproducir: ${title}`}
            onClick={() => {
              setPlaying(true);
              track("video_play", { video: id, platform: "youtube" });
            }}
          >
            <Image src="/beiked/il-baker-white.png" alt="" aria-hidden width={760} height={831} className="bk-yt__art" />
            <span className="bk-yt__play" aria-hidden>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <span className="bk-yt__src">{source}</span>
          </button>
        )}
      </div>
      <div className="bk-yt__meta">
        <span className="bk-tt__kicker">{kicker}</span>
        <h3 className="bk-tt__title">{title}</h3>
        <a
          className="bk-tt__link"
          href={`https://www.youtube.com/watch?v=${id}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver en YouTube ↗
        </a>
      </div>
    </article>
  );
}
