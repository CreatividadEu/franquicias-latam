"use client";

import { useEffect, useRef } from "react";

/**
 * Every click or tap on the Beiked pages: a cookie pops where the finger
 * landed, takes a bite and sheds crumbs, with a short crunch. The sound is
 * synthesized (filtered noise grains + a soft thump), so there is no audio
 * file to load or license. It only plays after the visitor's own tap, as
 * browsers require. Reduced motion keeps the sound and skips the animation.
 */
type WithWebkit = typeof window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as WithWebkit).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    const len = Math.ceil(ctx.sampleRate * 0.12);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function crunch() {
  const ac = audio();
  if (!ac || !master || !noise) return;
  const t0 = ac.currentTime + 0.005;
  const grains = 5 + Math.floor(Math.random() * 3);
  for (let i = 0; i < grains; i++) {
    const start = t0 + i * 0.021 + Math.random() * 0.012;
    const dur = 0.025 + Math.random() * 0.045;
    const src = ac.createBufferSource();
    src.buffer = noise;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1500 + Math.random() * 3200;
    bp.Q.value = 0.8 + Math.random() * 1.6;
    const g = ac.createGain();
    const peak = 0.5 * (1 - (i / grains) * 0.55);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(bp).connect(g).connect(master);
    src.start(start, Math.random() * 0.05, dur + 0.01);
  }
  // body of the bite
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, t0);
  osc.frequency.exponentialRampToValueAtTime(70, t0 + 0.08);
  const og = ac.createGain();
  og.gain.setValueAtTime(0.0001, t0);
  og.gain.exponentialRampToValueAtTime(0.28, t0 + 0.006);
  og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
  osc.connect(og).connect(master);
  osc.start(t0);
  osc.stop(t0 + 0.1);
}

const CRUMBS = 9;

export function CookieCrunch() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = 0;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return;
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      try {
        crunch();
      } catch {
        /* audio is a bonus */
      }
      if (reduced?.matches || !layer.current) return;
      const fx = document.createElement("div");
      fx.className = "bk-crunch";
      fx.style.left = `${e.clientX}px`;
      fx.style.top = `${e.clientY}px`;
      fx.style.setProperty("--r", `${Math.round(Math.random() * 50 - 25)}deg`);
      const cookie = document.createElement("span");
      cookie.className = "bk-crunch__cookie";
      fx.appendChild(cookie);
      for (let i = 0; i < CRUMBS; i++) {
        const c = document.createElement("span");
        c.className = `bk-crunch__crumb${i % 3 === 0 ? " is-y" : ""}`;
        const a = (Math.PI * 2 * i) / CRUMBS + Math.random() * 0.6;
        const dist = 34 + Math.random() * 30;
        c.style.setProperty("--dx", `${Math.cos(a) * dist}px`);
        c.style.setProperty("--dy", `${Math.sin(a) * dist + 14}px`);
        c.style.setProperty("--s", `${0.6 + Math.random() * 0.8}`);
        fx.appendChild(c);
      }
      layer.current.appendChild(fx);
      window.setTimeout(() => fx.remove(), 900);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return <div ref={layer} className="bk-crunch-layer" aria-hidden />;
}
