"use client";

import { useLayoutEffect, useMemo, useRef } from "react";

/**
 * Animates every number inside a short indicator ("10", "20–26%", "$142 M",
 * "+1.000", "≈40", "2020") when it scrolls into view. Spanish number format:
 * "." groups thousands, "," is the decimal mark. Years count up from 12 back.
 * Server render and reduced-motion show the final value.
 */
const NUM = /\d+(?:[.,]\d+)*/g;

type Part = { text: string } | { n: number; from: number; dec: number; group: boolean };

function parse(value: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const m of value.matchAll(NUM)) {
    const tok = m[0];
    const at = m.index ?? 0;
    if (at > last) parts.push({ text: value.slice(last, at) });
    const dec = tok.includes(",") ? tok.split(",")[1].length : 0;
    const group = /\.\d{3}(?!\d)/.test(tok);
    const n = parseFloat(tok.replace(/\./g, "").replace(",", "."));
    const isYear = dec === 0 && !group && n >= 1900 && n <= 2100;
    parts.push({ n, from: isYear ? n - 12 : 0, dec, group });
    last = at + tok.length;
  }
  if (last < value.length) parts.push({ text: value.slice(last) });
  return parts;
}

function format(v: number, dec: number, group: boolean) {
  const [int, frac] = v.toFixed(dec).split(".");
  const i = group ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : int;
  return frac ? `${i},${frac}` : i;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function CountUp({ value, ms = 1400, className }: { value: string; ms?: number; className?: string }) {
  const parts = useMemo(() => parse(value), [value]);
  const ref = useRef<HTMLSpanElement>(null);

  // Numbers are written straight into the DOM (no React state per frame):
  // the server renders the final value; the client rewinds it before paint
  // and counts up once the indicator is on screen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-n]"));
    const nums = parts.filter((x): x is Exclude<Part, { text: string }> => !("text" in x));
    const paint = (p: number) =>
      nodes.forEach((node, i) => {
        const x = nums[i];
        if (x) node.textContent = format(x.from + (x.n - x.from) * p, x.dec, x.group);
      });
    paint(0);
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / ms);
          paint(ease(t));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      paint(1);
    };
  }, [parts, ms]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>
        {parts.map((part, i) =>
          "text" in part ? (
            <span key={i}>{part.text}</span>
          ) : (
            <span key={i} data-n="">
              {format(part.n, part.dec, part.group)}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
