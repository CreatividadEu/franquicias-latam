"use client";

import { useEffect, useRef } from "react";

export type InstagramPost = {
  /** Shortcode from instagram.com/p/<code>/ */
  code: string;
  label: string;
  /** Local cover image, shown until Instagram's embed loads (and if it never does). */
  thumb: string;
  alt: string;
  width: number;
  height: number;
};

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

let embedScript: Promise<void> | null = null;

function loadEmbedScript(): Promise<void> {
  if (window.instgrm) return Promise.resolve();
  if (!embedScript) {
    embedScript = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://www.instagram.com/embed.js";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        embedScript = null;
        reject(new Error("instagram embed.js failed"));
      };
      document.body.appendChild(s);
    });
  }
  return embedScript;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Instagram's official blockquote markup. embed.js swaps it for the iframe,
 * so it lives in an opaque innerHTML island React never reconciles. Until
 * then (or if Instagram is blocked) the visitor sees the cover + a link.
 */
function blockquote(p: InstagramPost) {
  const url = `https://www.instagram.com/p/${p.code}/`;
  return (
    `<blockquote class="instagram-media" data-instgrm-permalink="${url}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14">` +
    `<a class="bk-ig__fallback" href="${url}" target="_blank" rel="noopener noreferrer">` +
    `<img src="${esc(p.thumb)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" />` +
    `<span>Ver en Instagram ↗</span></a></blockquote>`
  );
}

/** Row of embedded Instagram posts; embed.js loads only when the row nears the viewport. */
export function InstagramEmbeds({ posts }: { posts: readonly InstagramPost[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      loadEmbedScript()
        .then(() => window.instgrm?.Embeds.process())
        .catch(() => {
          /* the cover + link fallback stays */
        });
    };
    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="bk-igrow" ref={ref}>
      {posts.map((p) => (
        <figure className="bk-ig" key={p.code}>
          <figcaption className="bk-ig__label">{p.label}</figcaption>
          <div className="bk-ig__frame" dangerouslySetInnerHTML={{ __html: blockquote(p) }} />
        </figure>
      ))}
    </div>
  );
}
