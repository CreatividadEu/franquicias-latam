"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type InstagramPost = {
  /** Shortcode from instagram.com/p/<code>/ */
  code: string;
  label: string;
  /** Brand logo for the pill (the brand's own file); falls back to `label`. */
  logo?: { src: string; width: number; height: number; alt: string };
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

/**
 * Horizontal row of embedded Instagram posts with prev/next buttons.
 * embed.js loads only when the row nears the viewport.
 */
export function InstagramEmbeds({
  posts,
  title,
  titleClassName,
}: {
  posts: readonly InstagramPost[];
  title: string;
  titleClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 340) + 32), behavior: "smooth" });
  };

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
    <>
      <div className="bk-igrow__head">
        <p className={titleClassName}>{title}</p>
        <div className="bk-igrow__nav">
          <button type="button" className="bk-igrow__btn" onClick={() => step(-1)} disabled={edge.start} aria-label="Publicación anterior">
            ←
          </button>
          <button type="button" className="bk-igrow__btn" onClick={() => step(1)} disabled={edge.end} aria-label="Siguiente publicación">
            →
          </button>
        </div>
      </div>
      <div className="bk-igrow" ref={ref}>
      {posts.map((p) => (
        <figure className="bk-ig" key={p.code}>
          <figcaption className={`bk-ig__label${p.logo ? " bk-ig__label--logo" : ""}`}>
            {p.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logo.src} alt={p.logo.alt} width={p.logo.width} height={p.logo.height} />
            ) : (
              p.label
            )}
          </figcaption>
          <div className="bk-ig__frame" dangerouslySetInnerHTML={{ __html: blockquote(p) }} />
        </figure>
      ))}
      </div>
    </>
  );
}
