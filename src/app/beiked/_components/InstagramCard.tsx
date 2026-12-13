"use client";

import Image from "next/image";
import { track } from "./track";

/** Press item that lives on Instagram: local cover thumbnail, opens the post. */
export function InstagramCard({
  url,
  thumb,
  kicker,
  title,
  source,
}: {
  url: string;
  thumb: string;
  kicker: string;
  title: string;
  source: string;
}) {
  return (
    <a
      className="bk-igc"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("cta_click", { cta: "instagram_press", url })}
    >
      <span className="bk-igc__media">
        <Image src={thumb} alt="" width={720} height={1280} sizes="(max-width: 900px) 40vw, 230px" />
        <span className="bk-yt__play bk-igc__play" aria-hidden>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>
      </span>
      <span className="bk-igc__meta">
        <span className="bk-tt__kicker">{kicker}</span>
        <h3 className="bk-tt__title bk-igc__title">{title}</h3>
        <span className="bk-igc__src">{source}</span>
        <span className="bk-tt__link">Ver en Instagram ↗</span>
      </span>
    </a>
  );
}
