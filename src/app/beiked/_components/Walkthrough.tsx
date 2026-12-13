"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DeviceModule, EngineModule, HotspotInfo, LiteModule, Mode, NodeId, PhotoOptions, WalkthroughAPI } from "../_walkthrough/types";
import { track } from "./track";

/**
 * "Recorre el local" — the navigable store walkthrough.
 *
 * The engine (`../_walkthrough/`) is loaded only when the viewer nears the
 * viewport, and only the path the device needs:
 *  - phones / low-end → `lite.js`: Cycles panoramas only (~1 MB per stop), no real-time scene;
 *  - desktop / tablets → `engine.js`: real-time 3D for moves, cross-fades into the
 *    photoreal panorama at each stop; plan view stays real-time and orbitable.
 * Everything else here is the DOM chrome: plain React, zero renders per frame.
 */

const ASSET = "/beiked/walkthrough";
const VERSION = "v3";
const photo: PhotoOptions = {
  src: (key) => {
    const [id, variant] = key.split("@");
    return `${ASSET}/${id}-${variant}.${VERSION}.webp`;
  },
};

const NODES: { id: NodeId; label: string; sub: string; map: [number, number] }[] = [
  { id: "fachada", label: "Fachada", sub: "Frente sobre el corredor", map: [1190, 245] },
  { id: "acceso", label: "Acceso", sub: "Galletas bajo campanas doradas", map: [835, 345] },
  { id: "barra", label: "Barra", sub: "Neón, cajas y helados", map: [545, 385] },
  { id: "comedor", label: "Barra lateral", sub: "Banca en madera y espejo", map: [680, 320] },
  { id: "tras-barra", label: "Tras barra", sub: "Hornos y café a la vista", map: [460, 130] },
];

type UI = {
  ready: boolean;
  failed: boolean;
  progress: number;
  progressLabel: string;
  node: NodeId;
  index: number;
  mode: Mode;
  touring: boolean;
  orbit: boolean;
  hotspot: HotspotInfo | null;
  heading: number;
  x: number;
  z: number;
};

const INITIAL: UI = {
  ready: false,
  failed: false,
  progress: 0.05,
  progressLabel: "Preparando el recorrido",
  node: "fachada",
  index: 1,
  mode: "walk",
  touring: false,
  orbit: true,
  hotspot: null,
  heading: -90,
  x: 11.9,
  z: 2.45,
};

// minimap: plan in cm (x = 0 rear wall → 911 storefront, z = 0 north → 453 south)
const mapPct = (x: number, z: number) => ({ left: `${((x + 40) / 1270) * 100}%`, top: `${((z + 40) / 533) * 100}%` });

async function loadBrandFont() {
  // The engine draws in-scene labels on canvases with the family name "Lexend Deca".
  try {
    if ([...document.fonts].some((f) => f.family.replace(/"/g, "") === "Lexend Deca")) return;
    const face = new FontFace("Lexend Deca", `url(${ASSET}/lexend-deca.${VERSION}.woff2)`, { weight: "100 900" });
    await face.load();
    document.fonts.add(face);
  } catch {
    /* the engine falls back to system-ui */
  }
}

export function Walkthrough({ poster }: { poster: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<WalkthroughAPI | null>(null);
  const [ui, setUi] = useState<UI>(INITIAL);

  useEffect(() => {
    let alive = true;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) {
      setUi((u) => ({ ...u, failed: true }));
      return;
    }
    let viewed = false;
    const onEvent = (type: string, d: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!alive) return;
      switch (type) {
        case "progress":
          setUi((u) => ({ ...u, progress: d.p, progressLabel: d.label }));
          break;
        case "ready":
          setUi((u) => ({ ...u, ready: true, progress: 1, orbit: d.orbit !== false }));
          if (!viewed) { viewed = true; track("walkthrough_view", { render: d.render, photo: d.photo }); }
          break;
        case "node":
          setUi((u) => ({ ...u, node: d.id, index: d.index + 1 }));
          if (!apiRef.current?.state.touring) track("walkthrough_node", { id: d.id });
          break;
        case "mode":
          setUi((u) => ({ ...u, mode: d.mode }));
          if (d.mode === "plan") track("walkthrough_plan_open");
          break;
        case "tour":
          setUi((u) => ({ ...u, touring: d.playing }));
          break;
        case "hotspot":
          setUi((u) => ({ ...u, hotspot: d }));
          if (d) track("walkthrough_hotspot", { id: d.id });
          break;
        case "heading":
          setUi((u) => ({ ...u, heading: d.deg, x: d.x, z: d.z }));
          break;
      }
    };
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting || apiRef.current) return;
        io.disconnect();
        try {
          await loadBrandFont();
          const { pickRender } = (await import("../_walkthrough/device")) as unknown as DeviceModule;
          const opts = { quality: "auto" as const, photo, onEvent };
          const api =
            pickRender(opts) === "lite"
              ? await ((await import("../_walkthrough/lite")) as unknown as LiteModule).createLiteWalkthrough(canvas, opts)
              : await ((await import("../_walkthrough/engine")) as unknown as EngineModule).createWalkthrough(canvas, opts);
          if (!alive) api.dispose();
          else apiRef.current = api;
        } catch (err) {
          console.error("[beiked] walkthrough failed", err);
          if (alive) setUi((u) => ({ ...u, failed: true }));
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(host);
    // phones: the floating WhatsApp bubble would sit on the viewer's controls; CSS hides it while this is on screen
    const seen = new IntersectionObserver(([e]) => { host.dataset.inview = e.isIntersecting ? "1" : "0"; }, { threshold: 0.35 });
    seen.observe(host);
    const onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape") apiRef.current?.selectHotspot(null); };
    document.addEventListener("keydown", onKey);
    return () => {
      alive = false;
      io.disconnect();
      seen.disconnect();
      document.removeEventListener("keydown", onKey);
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, []);

  const goTo = useCallback((id: NodeId) => apiRef.current?.goTo(id), []);
  const togglePlan = useCallback(() => {
    const api = apiRef.current;
    if (api) api.setMode(api.state.mode === "plan" ? "walk" : "plan");
  }, []);
  const toggleTour = useCallback(() => {
    const api = apiRef.current;
    if (!api) return;
    if (api.state.touring) api.stopTour();
    else { api.startTour(); track("walkthrough_tour_start"); }
  }, []);

  const plan = ui.mode === "plan";
  const current = NODES.find((n) => n.id === ui.node) ?? NODES[0];
  const cone = mapPct(Math.min(ui.x, 11.9) * 100, ui.z * 100);

  return (
    <div className="bk-wt-frame" ref={hostRef} data-ready={ui.ready ? "1" : "0"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="bk-wt-poster" src={poster} alt="Fachada del local Beiked en el centro comercial, render fotorrealista" loading="lazy" decoding="async" />
      <canvas
        ref={canvasRef}
        className="bk-wt-canvas"
        tabIndex={0}
        aria-label="Recorrido 3D del local Beiked. Arrastra para mirar alrededor; usa los botones de abajo para moverte por el local."
      />

      <div className="bk-wt-chrome">
        <div className="bk-wt-glass bk-wt-chip" aria-live="polite">
          <span className="bk-wt-chip__n">{plan ? "3D" : `${String(ui.index).padStart(2, "0")} / 05`}</span>
          <span className="bk-wt-chip__t">
            <strong>{plan ? "Planta 3D" : current.label}</strong>
            <span>{plan ? (ui.orbit ? "Los 40 m² completos · arrastra para girar" : "Los 40 m² completos") : current.sub}</span>
          </span>
        </div>

        <button type="button" className="bk-wt-glass bk-wt-tour" aria-pressed={ui.touring} aria-label={ui.touring ? "Pausar recorrido" : "Recorrido guiado"} onClick={toggleTour} disabled={!ui.ready}>
          {ui.touring ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" /><rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" /></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>
          )}
          <span>{ui.touring ? "Pausar recorrido" : "Recorrido guiado"}</span>
        </button>

        {ui.hotspot && (
          <div className="bk-wt-card" role="dialog" aria-label={ui.hotspot.title}>
            <div className="bk-wt-card__head">
              <div>
                <p className="bk-wt-card__k">{ui.hotspot.spec}</p>
                <h3 className="bk-wt-card__t">{ui.hotspot.title}</h3>
              </div>
              <button type="button" className="bk-wt-card__x" aria-label="Cerrar" onClick={() => apiRef.current?.selectHotspot(null)}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p>{ui.hotspot.body}</p>
          </div>
        )}

        <div className="bk-wt-glass bk-wt-map">
          <div className="bk-wt-map__plan">
            <svg viewBox="-40 -40 1270 533" role="img" aria-label="Planta del local con tu posición">
              <rect x="911" y="-40" width="320" height="533" fill="#EDE6DC" />
              <rect x="0" y="0" width="911" height="453" fill="#FBF7F1" />
              <rect x="10.6" y="33.7" width="242.4" height="408.3" fill="#D9D1C8" />
              <rect x="355" y="11.7" width="429" height="24" fill="#F0E6D6" />
              <rect x="268" y="34.8" width="590" height="45.2" fill="#F2B8C6" />
              <rect x="311" y="183" width="194" height="85" fill="#F49BB4" />
              <rect x="505" y="169" width="169" height="99" fill="#FFFFFF" stroke="#C9BFB6" strokeWidth="4" />
              <rect x="674" y="183" width="186" height="85" fill="#F49BB4" />
              <rect x="790" y="80" width="70" height="188" fill="#F49BB4" />
              <rect x="295" y="412" width="560" height="30" fill="#C9A27A" />
              {[345, 430, 515, 600, 685, 770].map((cx) => <circle key={cx} cx={cx} cy="386" r="16" fill="#F0B928" />)}
              <rect x="262" y="175" width="6" height="263" fill="#9FB3BA" />
              <rect x="0" y="0" width="10.6" height="453" fill="#2B0A18" />
              <rect x="0" y="0" width="355" height="34.8" fill="#2B0A18" />
              <rect x="355" y="0" width="429" height="11.7" fill="#2B0A18" />
              <rect x="784" y="0" width="102" height="34.8" fill="#2B0A18" />
              <rect x="0" y="442" width="886" height="11" fill="#2B0A18" />
              <rect x="253" y="34.8" width="9" height="47.2" fill="#2B0A18" />
              <rect x="253" y="167" width="9" height="275" fill="#2B0A18" />
              <rect x="886" y="0" width="24" height="46" fill="#2B0A18" />
              <rect x="886" y="430" width="24" height="23" fill="#2B0A18" />
            </svg>
            <div className="bk-wt-map__cone" aria-hidden style={{ left: cone.left, top: cone.top, opacity: plan || !ui.ready ? 0 : 1, transform: `rotate(${ui.heading}deg)` }}>
              <svg width="40" height="40" viewBox="-20 -36 40 40"><path d="M0 0 L-16 -30 A 34 34 0 0 1 16 -30 Z" fill="rgba(223,3,81,.3)" /><circle r="5" fill="#DF0351" stroke="#fff" strokeWidth="1.6" /></svg>
            </div>
            {NODES.map((n) => {
              const p = mapPct(n.map[0], n.map[1]);
              const on = !plan && ui.node === n.id;
              return (
                <button key={n.id} type="button" className="bk-wt-map__node" style={{ left: p.left, top: p.top }} aria-label={`Ir a ${n.label}`} onClick={() => goTo(n.id)}>
                  <span data-on={on ? "1" : "0"} />
                </button>
              );
            })}
          </div>
          <div className="bk-wt-map__cap">
            <strong>Planta · 40 m²</strong>
            <span>9,1 × 4,5 m</span>
          </div>
        </div>

        <p className="bk-wt-hint">
          {plan
            ? ui.orbit ? "Arrastra para girar · Toca un punto para entrar" : "Toca un punto para entrar"
            : "Arrastra para mirar · Toca el piso o un punto para avanzar"}
        </p>

        <div className="bk-wt-seg">
          <div className="bk-wt-glass bk-wt-seg__in" role="group" aria-label="Paradas del recorrido">
            {NODES.map((n) => {
              const on = !plan && ui.node === n.id;
              return (
                <button key={n.id} type="button" aria-pressed={on} data-on={on ? "1" : "0"} onClick={() => goTo(n.id)}>
                  {n.label}
                </button>
              );
            })}
            <button type="button" aria-pressed={plan} data-on={plan ? "1" : "0"} onClick={togglePlan}>
              Planta 3D
            </button>
          </div>
        </div>
      </div>

      {!ui.ready && !ui.failed && (
        <div className="bk-wt-loading" aria-live="polite">
          <span className="bk-wt-loading__k">Recorrido 3D</span>
          <div className="bk-wt-loading__bar"><div style={{ width: `${Math.round(ui.progress * 100)}%` }} /></div>
          <span className="bk-wt-loading__l">{ui.progressLabel}</span>
        </div>
      )}
      {ui.failed && (
        <div className="bk-wt-failed">
          <p>Tu navegador no pudo iniciar el recorrido 3D. Prueba desde un navegador actualizado con WebGL activado.</p>
        </div>
      )}
    </div>
  );
}
